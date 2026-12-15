const express = require("express");
const router = express.Router();

const Car = require("../models/carModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const authMiddleware = require("../middlewares/authMiddleware");

// 1. Home Page
router.get("/", (req, res) => {
  res.status(200).render("home", {
    title: "Welcome",
    user: "Mohamed",
    currentPath: "/",
    mapboxPublicToken: process.env.MAPBOX_PUBLIC_TOKEN || "",
  });
});

// 2. All Cars (Overview) Page
router.get("/cars", (req, res) => {
  res.status(200).render("overview", {
    title: "All Cars",
    user: "Mohamed",
    currentPath: "/cars",
  });
});

// 3. Single Car Details Page
router.get(
  "/cars/:id",
  catchAsync(async (req, res, next) => {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return next(new AppError("No car found with that ID", 404));
    }

    res.status(200).render("carDetail", {
      title: car.name,
      user: "Mohamed",
      currentPath: "/cars",
      car,
    });
  }),
);

// 4. All Cars Collection Page
router.get("/all-cars", (req, res) => {
  res.status(200).render("allCars", {
    title: "Our Collection",
    currentPath: "/all-cars",
  });
});

// 5. Login Page
router.get("/login", (req, res) => {
  res.status(200).render("login", {
    title: "Login",
    currentPath: "/login",
  });
});

// 6. Sign Up Page
router.get("/signup", (req, res) => {
  res.status(200).render("signup", {
    title: "Create Account",
    currentPath: "/signup",
  });
});

// 7. Profile Page
router.get("/profile", (req, res) => {
  res.status(200).render("profile", {
    title: "My Account",
    currentPath: "/profile",
  });
});

// 8. Admin Dashboard Page
router.get(
  "/admin",
  authMiddleware.protect,
  authMiddleware.restrictTo("admin"),
  (req, res) => {
    res.status(200).render("adminDashboard", {
      title: "Admin Dashboard",
      currentPath: "/admin",
    });
  },
);

// 9. Forgot Password Page
router.get("/forgot-password", (req, res) => {
  res.status(200).render("forgotPassword", {
    title: "Forgot Password",
    currentPath: "/forgot-password",
  });
});

// 10. Reset Password Page
router.get("/reset-password/:token", (req, res) => {
  res.status(200).render("resetPassword", {
    title: "Reset Password",
    currentPath: "/reset-password",
    token: req.params.token,
  });
});

// Admin Cars Management Page
router.get(
  "/admin/cars",
  authMiddleware.protect,
  authMiddleware.restrictTo("admin"),
  (req, res) => {
    res.status(200).render("adminCars", {
      title: "Manage Cars",
      currentPath: "/admin/cars",
    });
  },
);

// Admin Reviews Management Page
router.get(
  "/admin/reviews",
  authMiddleware.protect,
  authMiddleware.restrictTo("admin"),
  (req, res) => {
    res.status(200).render("adminReviews", {
      title: "Manage Reviews",
      currentPath: "/admin/reviews",
    });
  },
);

// Admin Users Management Page
router.get(
  "/admin/users",
  authMiddleware.protect,
  authMiddleware.restrictTo("admin"),
  (req, res) => {
    res.status(200).render("adminUsers", {
      title: "Manage Users",
      currentPath: "/admin/users",
    });
  },
);

module.exports = router;
