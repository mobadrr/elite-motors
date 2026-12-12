const express = require("express");
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(authMiddleware.protect, authMiddleware.restrictTo("admin"));

router.get("/stats", adminController.getDashboardStats);

router.get("/users", adminController.getAllUsers);

router.patch("/users/:id/role", adminController.updateUserRole);
router.delete("/users/:id", adminController.deleteUser);

module.exports = router;
