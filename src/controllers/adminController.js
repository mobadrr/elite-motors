const Car = require("../models/carModel");
const User = require("../models/userModel");
const Review = require("../models/reviewModel");
const catchAsync = require("../utils/catchAsync");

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
