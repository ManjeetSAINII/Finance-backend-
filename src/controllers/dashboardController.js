const { getDb } = require("../db/database");

function getSummary(req, res) {
  const db = getDb();

  const totals = db.prepare(`
    SELECT
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses,
      COUNT(*) AS record_count
    FROM records WHERE deleted_at IS NULL
  `).get();

  totals.net_balance = (totals.total_income || 0) - (totals.total_expenses || 0);

  res.json(totals);
}

function getCategoryBreakdown(req, res) {
  const rows = getDb().prepare(`
    SELECT
      category,
      type,
      COUNT(*) AS count,
      SUM(amount) AS total,
      AVG(amount) AS average
    FROM records
    WHERE deleted_at IS NULL
    GROUP BY category, type
    ORDER BY total DESC
  `).all();

  res.json(rows);
}

function getMonthlyTrends(req, res) {
  const rows = getDb().prepare(`
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END) AS net
    FROM records
    WHERE deleted_at IS NULL
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `).all();

  res.json(rows);
}

function getRecentActivity(req, res) {
  const limit = Math.min(50, parseInt(req.query.limit) || 10);

  const rows = getDb().prepare(`
    SELECT r.id, r.amount, r.type, r.category, r.date, r.notes,
           u.name AS created_by_name
    FROM records r
    JOIN users u ON u.id = r.created_by
    WHERE r.deleted_at IS NULL
    ORDER BY r.created_at DESC
    LIMIT ?
  `).all(limit);

  res.json(rows);
}

function getWeeklyTrends(req, res) {
  const rows = getDb().prepare(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
    FROM records
    WHERE deleted_at IS NULL
    GROUP BY week
    ORDER BY week DESC
    LIMIT 8
  `).all();

  res.json(rows);
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
  getWeeklyTrends,
};
