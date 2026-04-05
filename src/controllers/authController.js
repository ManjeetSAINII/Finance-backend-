const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDb } = require("../db/database");
const { JWT_SECRET } = require("../middleware/auth");

const TOKEN_TTL = "8h";

function login(req, res) {
  const { email, password } = req.body;

  const user = getDb()
    .prepare("SELECT * FROM users WHERE email = ? AND status = 'active'")
    .get(email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_TTL });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

function me(req, res) {
  res.json(req.user);
}

module.exports = { login, me };
