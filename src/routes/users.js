const router = require("express").Router();
const ctrl = require("../controllers/usersController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate, userSchema } = require("../middleware/validate");

router.use(authenticate);

router.get("/",       authorize("admin"),           ctrl.listUsers);
router.get("/:id",    authorize("admin"),           ctrl.getUser);
router.post("/",      authorize("admin"), validate(userSchema), ctrl.createUser);
router.patch("/:id",  authorize("admin"),           ctrl.updateUser);
router.delete("/:id", authorize("admin"),           ctrl.deleteUser);

module.exports = router;
