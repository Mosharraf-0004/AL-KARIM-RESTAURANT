const jwt = require("jsonwebtoken");

function getJwtSecret() {
  return process.env.JWT_SECRET || "alkarim_dev_jwt_secret_change_in_prod";
}

/**
 * Verifies the Bearer JWT and attaches `req.user`.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const parts = authHeader.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const decoded = jwt.verify(parts[1], getJwtSecret());
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired session token." });
  }
}

/**
 * Ensures the authenticated user has the `admin` role.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  return next();
}

module.exports = {
  getJwtSecret,
  requireAuth,
  requireAdmin,
};
