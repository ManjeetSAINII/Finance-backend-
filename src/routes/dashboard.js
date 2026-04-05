const router = require("express").Router();
const ctrl = require("../controllers/dashboardController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate);
router.use(authorize("admin", "analyst")); // viewers cannot access analytics

router.get("/summary",    ctrl.getSummary);
router.get("/categories", ctrl.getCategoryBreakdown);
router.get("/monthly",    ctrl.getMonthlyTrends);
router.get("/weekly",     ctrl.getWeeklyTrends);
router.get("/recent",     ctrl.getRecentActivity);

module.exports = router;
