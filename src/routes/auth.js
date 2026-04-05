const router = require("express").Router();
const { login, me } = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");
const { validate, loginSchema } = require("../middleware/validate");

router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);
router.get("/", (req, res) => {
  res.send("Auth route working ✅");
});

module.exports = router;
