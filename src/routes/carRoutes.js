const express = require("express");
const carController = require("../controllers/carController");
const authMiddleware = require("../middlewares/authMiddleware");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

const router = express.Router();

// Public Routes
router.route("/").get(carController.getAllCars);
router.route("/:id").get(carController.getCar);

// Protected Routes - Admin Only
router
  .route("/")
  .post(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    uploadMiddleware.uploadCarImages,
    uploadMiddleware.resizeCarImages,
    carController.createCar,
  );

router
  .route("/:id")
  .patch(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    uploadMiddleware.uploadCarImages,
    uploadMiddleware.resizeCarImages,
    carController.updateCar,
  )
  .delete(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    carController.deleteCar,
  );

// Delete a car image
router
  .route("/:id/images/:imageIndex")
  .delete(
    authMiddleware.protect,
    authMiddleware.restrictTo("admin"),
    carController.deleteCarImage,
  );

module.exports = router;
