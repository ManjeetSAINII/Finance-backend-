// Lightweight validation helpers — no external library needed

function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === "")) {
        errors.push(`${field} is required`);
        continue;
      }
      if (value === undefined || value === null) continue;

      if (rules.type === "number" && isNaN(Number(value))) {
        errors.push(`${field} must be a number`);
      }
      if (rules.type === "number" && rules.min !== undefined && Number(value) <= rules.min) {
        errors.push(`${field} must be greater than ${rules.min}`);
      }
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(", ")}`);
      }
      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push(`${field} has an invalid format`);
      }
      if (rules.maxLength && String(value).length > rules.maxLength) {
        errors.push(`${field} must be at most ${rules.maxLength} characters`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }
    next();
  };
}

const recordSchema = {
  amount:   { required: true, type: "number", min: 0 },
  type:     { required: true, enum: ["income", "expense"] },
  category: { required: true, maxLength: 100 },
  date:     { required: true, pattern: /^\d{4}-\d{2}-\d{2}$/ },
  notes:    { maxLength: 500 },
};

const userSchema = {
  name:     { required: true, maxLength: 100 },
  email:    { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { required: true, maxLength: 128 },
  role:     { required: true, enum: ["viewer", "analyst", "admin"] },
};

const loginSchema = {
  email:    { required: true },
  password: { required: true },
};

module.exports = { validate, recordSchema, userSchema, loginSchema };
