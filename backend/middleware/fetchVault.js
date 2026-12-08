
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

const fetchVault = (req, res, next) => {
  res.set("Cache-Control", "no-store");

  const vaultToken = req.header("vault-token");

  if (!vaultToken) {
    return res.status(403).json({
      error: "Private Notes are locked"
    });
  }

  try {
    const data = jwt.verify(vaultToken, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    if (
      data.purpose !== "private-notes" ||
      !req.user ||
      data.userId !== String(req.user.id)
    ) {
      return res.status(403).json({
        error: "Invalid vault access token"
      });
    }

    next();

  } catch (error) {
    return res.status(403).json({
      error: "Vault session expired. Please unlock again."
    });
  }
};

module.exports = fetchVault;
