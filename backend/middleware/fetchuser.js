
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

const fetchUser = (req, res, next) => {
  const token = req.header("auth-token");

  if (!token) {
    return res.status(401).json({
      error: "Please authenticate using a valid token"
    });
  }

  try {
    const data = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    // Reject private vault tokens as normal login tokens
    if (data.purpose || !data.user || !data.user.id) {
      return res.status(401).json({
        error: "Invalid authentication token"
      });
    }

    req.user = data.user;
    next();

  } catch (error) {
    return res.status(401).json({
      error: "Please authenticate using a valid token"
    });
  }
};

module.exports = fetchUser;
