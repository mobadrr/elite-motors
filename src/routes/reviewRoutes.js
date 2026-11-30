const express = require("express");
const reviewController = require("../controllers/reviewController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Public Routes
router.route("/").get(reviewController.getAllReviews);

// Admin Only - Get All Reviews (Including Inactive)
router.get(
  "/admin",
  authMiddleware.protect,
  authMiddleware.restrictTo("admin"),
  reviewController.getAllReviewsAdmin,
);

// Protected Routes - Logged-in Users
router.route("/").post(authMiddleware.protect, reviewController.createReview);

// Admin Only - Update and Delete
router
  .route("/:id")
  .get(reviewController.getReview)
  .patch(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    reviewController.updateReview,
  )
  .delete(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    reviewController.deleteReview,
  );

module.exports = router;
