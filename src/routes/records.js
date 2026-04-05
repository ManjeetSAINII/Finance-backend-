const router = require("express").Router();
const ctrl = require("../controllers/recordsController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate, recordSchema } = require("../middleware/validate");

router.use(authenticate);

// All roles can read
router.get("/",    ctrl.listRecords);
router.get("/:id", ctrl.getRecord);

// Analysts and admins can create/update
router.post("/",     authorize("admin", "analyst"), validate(recordSchema), ctrl.createRecord);
router.patch("/:id", authorize("admin", "analyst"),                         ctrl.updateRecord);

// Only admins can delete (soft)
router.delete("/:id", authorize("admin"), ctrl.deleteRecord);

module.exports = router;
