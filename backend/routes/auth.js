const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var fetchUser = require('../middleware/fetchUser');
const { rateLimit } = require("express-rate-limit");

const JWT_SECRET = process.env.JWT_SECRET;

const vaultUnlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    error: "Too many attempts. Please try again after 15 minutes."
  }
});

// Route 1: Create a user using POST "/api/auth". No login required
router.post('/', [
    body('name', 'Enter a valid name').isLength({ min: 3 }),
    body('email', 'Enter a valid email').isEmail(),
    body('password', 'Password must be at least 5 characters long').isLength({ min: 5 })
], async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success, errors: errors.array() });
    }
    try {
        let user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).json({ success, error: "Sorry a user with this email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const secPass = await bcrypt.hash(req.body.password, salt);
        user = await User.create({
            name: req.body.name,
            password: secPass,
            email: req.body.email
        });

        const data = { user: { id: user.id } };
        const authToken = jwt.sign(data, JWT_SECRET);

        success = true;
        res.json({ success, authToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: "Internal server error" });
    }
});

// Route 2: Authenticate a user using POST "/api/auth/login". No login required
router.post('/login', [
    body('email', 'Enter a valid email').isEmail(),
    body('password', 'Password cannot be blank').exists(),
], async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success, errors: errors.array() });
    }

    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success, error: "Please try to login with correct credentials" });
        }

        const passwordCompare = await bcrypt.compare(password, user.password);
        if (!passwordCompare) {
            return res.status(400).json({ success, error: "Please try to login with correct credentials" });
        }

        const payLoad = { user: { id: user.id } };
        const authToken = jwt.sign(payLoad, JWT_SECRET);
        success = true;
        res.json({ success, authToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: "Internal server error" });
    }
});

// Route 3: Get logged in user details using POST "/api/auth/getuser". Login required
router.post('/getuser', fetchUser, async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId).select("-password");
        res.send(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});


// Route 4: Unlock Private Notes using account password
router.post(
  "/unlockvault",
  fetchUser,
  vaultUnlockLimiter,
  async (req, res) => {
    try {
      res.set("Cache-Control", "no-store");

      const { password } = req.body || {};

      if (
        typeof password !== "string" ||
        password.length === 0 ||
        password.length > 1024
      ) {
        return res.status(400).json({
          success: false,
          error: "Please enter your account password"
        });
      }

      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: "User not found"
        });
      }

      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          error: "Incorrect password"
        });
      }

      // Generate temporary Private Notes access token
      const vaultToken = jwt.sign(
        {
          purpose: "private-notes",
          userId: user.id
        },
        JWT_SECRET,
        {
          algorithm: "HS256",
          expiresIn: "5m"
        }
      );

      res.json({
        success: true,
        message: "Private Notes unlocked successfully",
        vaultToken,
        expiresIn: 300
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        error: "Internal server error"
      });
    }
  }
);


module.exports = router;