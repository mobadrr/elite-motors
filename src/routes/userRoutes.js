const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const authLimiter = require("../middlewares/rateLimiter");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/signup", authLimiter, userController.signup);
router.post("/login", authLimiter, userController.login);
router.post("/logout", userController.logout);
router.post("/forgotPassword", authLimiter, userController.forgotPassword);
router.patch("/resetPassword/:token", userController.resetPassword);

router.get("/me", authMiddleware.protect, userController.getMe);
router.patch(
  "/me",
  authMiddleware.protect,
  uploadMiddleware.uploadUserPhoto,
  uploadMiddleware.resizeUserPhoto,
  userController.updateMe,
);
router.patch(
  "/updateMyPassword",
  authMiddleware.protect,
  userController.updateMyPassword,
);

module.exports = router;
