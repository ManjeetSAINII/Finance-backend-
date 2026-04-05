const bcrypt = require("bcryptjs");
const { getDb } = require("../db/database");

const SAFE_FIELDS = "id, name, email, role, status, created_at";

function listUsers(req, res) {
  const users = getDb().prepare(`SELECT ${SAFE_FIELDS} FROM users ORDER BY created_at DESC`).all();
  res.json(users);
}

function getUser(req, res) {
  const user = getDb()
    .prepare(`SELECT ${SAFE_FIELDS} FROM users WHERE id = ?`)
    .get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
}

function createUser(req, res) {
  const { name, email, password, role } = req.body;
  const db = getDb();

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (exists) return res.status(409).json({ error: "Email already in use" });

  const hashed = bcrypt.hashSync(password, 10);
  const result = db
    .prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)")
    .run(name, email, hashed, role);

  const user = db
    .prepare(`SELECT ${SAFE_FIELDS} FROM users WHERE id = ?`)
    .get(result.lastInsertRowid);

  res.status(201).json(user);
}

function updateUser(req, res) {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  // Non-admins can only update their own profile (no role change)
  if (req.user.role !== "admin" && req.user.id !== user.id) {
    return res.status(403).json({ error: "Cannot modify another user" });
  }

  const { name, email, role, status } = req.body;
  const updatedName   = name   ?? user.name;
  const updatedEmail  = email  ?? user.email;
  const updatedRole   = (req.user.role === "admin" && role)   ? role   : user.role;
  const updatedStatus = (req.user.role === "admin" && status) ? status : user.status;

  if (email && email !== user.email) {
    const taken = db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").get(email, user.id);
    if (taken) return res.status(409).json({ error: "Email already in use" });
  }

  db.prepare(`
    UPDATE users SET name = ?, email = ?, role = ?, status = ? WHERE id = ?
  `).run(updatedName, updatedEmail, updatedRole, updatedStatus, user.id);

  const updated = db.prepare(`SELECT ${SAFE_FIELDS} FROM users WHERE id = ?`).get(user.id);
  res.json(updated);
}

function deleteUser(req, res) {
  const db = getDb();
  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (user.id === req.user.id) return res.status(400).json({ error: "Cannot delete yourself" });

  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.status(204).send();
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };
