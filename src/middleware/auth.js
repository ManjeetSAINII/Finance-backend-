const jwt = require("jsonwebtoken");
const { getDb } = require("../db/database");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_in_production";

// Attach user to req if token is valid
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or malformed token" });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getDb()
      .prepare("SELECT id, name, email, role, status FROM users WHERE id = ?")
      .get(payload.id);

    if (!user)           return res.status(401).json({ error: "User not found" });
    if (user.status !== "active") return res.status(403).json({ error: "Account is inactive" });

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Role guard factory — usage: authorize("admin") or authorize("admin","analyst")
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}

module.exports = { authenticate, authorize, JWT_SECRET };
