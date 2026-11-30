const express = require("express");
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(authMiddleware.protect, authMiddleware.restrictTo("admin"));

router.get("/stats", adminController.getDashboardStats);

module.exports = router;
