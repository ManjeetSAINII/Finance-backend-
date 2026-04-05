const bcrypt = require("bcryptjs");
const { getDb } = require("./database");

const db = getDb();

const users = [
  { name: "Alice Admin",   email: "admin@example.com",   password: "admin123",   role: "admin" },
  { name: "Alice Analyst", email: "analyst@example.com", password: "analyst123", role: "analyst" },
  { name: "Victor Viewer", email: "viewer@example.com",  password: "viewer123",  role: "viewer" },
];

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password, role)
  VALUES (@name, @email, @password, @role)
`);

for (const u of users) {
  insertUser.run({ ...u, password: bcrypt.hashSync(u.password, 10) });
}

const adminId = db.prepare("SELECT id FROM users WHERE email = 'admin@example.com'").get().id;

const categories = ["Salary", "Rent", "Utilities", "Groceries", "Travel", "Software", "Marketing", "Consulting"];

const insertRecord = db.prepare(`
  INSERT INTO records (amount, type, category, date, notes, created_by)
  VALUES (@amount, @type, @category, @date, @notes, @created_by)
`);

const seedRecords = db.transaction(() => {
  for (let i = 0; i < 30; i++) {
    const isIncome = Math.random() > 0.45;
    const month = String(Math.floor(Math.random() * 6) + 1).padStart(2, "0");
    const day   = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    insertRecord.run({
      amount:     parseFloat((Math.random() * 9000 + 100).toFixed(2)),
      type:       isIncome ? "income" : "expense",
      category:   categories[Math.floor(Math.random() * categories.length)],
      date:       `2025-${month}-${day}`,
      notes:      `Seed record ${i + 1}`,
      created_by: adminId,
    });
  }
});

seedRecords();

console.log("✅ Database seeded.");
console.log("   admin@example.com   / admin123");
console.log("   analyst@example.com / analyst123");
console.log("   viewer@example.com  / viewer123");
