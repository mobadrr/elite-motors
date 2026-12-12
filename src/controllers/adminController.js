const Car = require("../models/carModel");
const User = require("../models/userModel");
const Review = require("../models/reviewModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const [totalCars, totalReviews, totalUsers] = await Promise.all([
    Car.countDocuments(),
    Review.countDocuments(),
    User.countDocuments(),
  ]);

  res.status(200).json({
    status: "success",
    data: {
      stats: {
        totalCars,
        totalReviews,
        totalUsers,
      },
    },
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find().select("name email role photo createdAt");

  res.status(200).json({
    status: "success",
    results: users.length,
    data: {
      users,
    },
  });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  const { id } = req.params;

  if (!["user", "admin"].includes(role)) {
    return next(new AppError("Invalid role", 400));
  }

  if (id === process.env.PRIMARY_ADMIN_ID) {
    return next(new AppError("You cannot change the primary admin role", 403));
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    {
      new: true,
      runValidators: true,
    },
  ).select("name email role photo createdAt");

  if (!user) {
    return next(new AppError("No user found with that ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      user,
    },
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const userId = req.params.id;

  // 1. Check if user exists
  const user = await User.findById(userId);

  if (!user) {
    return next(new AppError("No user found with this ID", 404));
  }

  // 2. Protect the primary admin account
  if (user._id.toString() === process.env.PRIMARY_ADMIN_ID) {
    return next(
      new AppError("You cannot delete the primary admin account", 403),
    );
  }

  // 3. Delete all reviews belonging to this user
  await Review.deleteMany({ user: userId });

  // 4. Delete the user
  await User.findByIdAndDelete(userId);

  // 5. Send response
  res.status(204).json({
    status: "success",
    data: null,
  });
});
