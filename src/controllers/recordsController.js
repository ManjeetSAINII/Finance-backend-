const { getDb } = require("../db/database");

function buildFilter(query) {
  const conditions = ["r.deleted_at IS NULL"];
  const params = [];

  if (query.type)       { conditions.push("r.type = ?");           params.push(query.type); }
  if (query.category)   { conditions.push("r.category LIKE ?");    params.push(`%${query.category}%`); }
  if (query.from)       { conditions.push("r.date >= ?");          params.push(query.from); }
  if (query.to)         { conditions.push("r.date <= ?");          params.push(query.to); }
  if (query.min_amount) { conditions.push("r.amount >= ?");        params.push(Number(query.min_amount)); }
  if (query.max_amount) { conditions.push("r.amount <= ?");        params.push(Number(query.max_amount)); }

  return { where: conditions.join(" AND "), params };
}

function listRecords(req, res) {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const { where, params } = buildFilter(req.query);

  const db = getDb();
  const total = db.prepare(`SELECT COUNT(*) AS n FROM records r WHERE ${where}`).get(...params).n;
  const rows  = db.prepare(`
    SELECT r.*, u.name AS created_by_name
    FROM records r
    JOIN users u ON u.id = r.created_by
    WHERE ${where}
    ORDER BY r.date DESC, r.id DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({
    data: rows,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

function getRecord(req, res) {
  const record = getDb().prepare(`
    SELECT r.*, u.name AS created_by_name
    FROM records r JOIN users u ON u.id = r.created_by
    WHERE r.id = ? AND r.deleted_at IS NULL
  `).get(req.params.id);

  if (!record) return res.status(404).json({ error: "Record not found" });
  res.json(record);
}

function createRecord(req, res) {
  const { amount, type, category, date, notes } = req.body;
  const db = getDb();

  const result = db.prepare(`
    INSERT INTO records (amount, type, category, date, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(Number(amount), type, category, date, notes || null, req.user.id);

  const record = db.prepare("SELECT * FROM records WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(record);
}

function updateRecord(req, res) {
  const db = getDb();
  const record = db.prepare("SELECT * FROM records WHERE id = ? AND deleted_at IS NULL").get(req.params.id);
  if (!record) return res.status(404).json({ error: "Record not found" });

  const amount   = req.body.amount   !== undefined ? Number(req.body.amount) : record.amount;
  const type     = req.body.type     ?? record.type;
  const category = req.body.category ?? record.category;
  const date     = req.body.date     ?? record.date;
  const notes    = req.body.notes    !== undefined ? req.body.notes : record.notes;

  if (req.body.amount !== undefined && amount <= 0) {
    return res.status(400).json({ error: "amount must be greater than 0" });
  }

  db.prepare(`
    UPDATE records
    SET amount = ?, type = ?, category = ?, date = ?, notes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(amount, type, category, date, notes, record.id);

  res.json(db.prepare("SELECT * FROM records WHERE id = ?").get(record.id));
}

function deleteRecord(req, res) {
  const db = getDb();
  const record = db.prepare("SELECT id FROM records WHERE id = ? AND deleted_at IS NULL").get(req.params.id);
  if (!record) return res.status(404).json({ error: "Record not found" });

  // Soft delete
  db.prepare("UPDATE records SET deleted_at = datetime('now') WHERE id = ?").run(record.id);
  res.status(204).send();
}

module.exports = { listRecords, getRecord, createRecord, updateRecord, deleteRecord };
