const Review = require("../models/reviewModel");
const mongoose = require("mongoose");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

// Create a new review
// Create a new review
exports.createReview = catchAsync(async (req, res, next) => {
  const newReview = await Review.create({
    name: req.user.name,
    photo: req.user.photo,
    review: req.body.review,
    user: req.user.id,
  });

  res.status(201).json({
    status: "success",
    data: { review: newReview },
  });
});
// Get all active reviews (Public)
exports.getAllReviews = catchAsync(async (req, res, next) => {
  const reviews = await Review.find({ active: true })
    .select("user name photo review")
    .populate("user", "name photo");

  const formattedReviews = reviews.map((review) => ({
    _id: review._id,
    name: review.user?.name || review.name,
    photo: review.user?.photo || review.photo,
    review: review.review,
  }));

  res.status(200).json({
    status: "success",
    results: formattedReviews.length,
    data: {
      reviews: formattedReviews,
    },
  });
});

// Get all reviews (Admin)
// Get all reviews (Admin)
exports.getAllReviewsAdmin = catchAsync(async (req, res, next) => {
  const reviews = await Review.find()
    .select("user name photo review active createdAt")
    .populate("user", "name photo");

  const formattedReviews = reviews.map((review) => ({
    _id: review._id,
    name: review.user?.name || review.name,
    photo: review.user?.photo || review.photo,
    review: review.review,
    active: review.active,
    createdAt: review.createdAt,
  }));

  res.status(200).json({
    status: "success",
    results: formattedReviews.length,
    data: {
      reviews: formattedReviews,
    },
  });
});

// Get a single review
exports.getReview = catchAsync(async (req, res, next) => {
  // 1) Validate review ID
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid review ID", 400));
  }

  // 2) Find review
  const review = await Review.findById(req.params.id);

  // 3) Check if review exists
  if (!review) {
    return next(new AppError("No review found with this ID", 404));
  }

  // 4) Hide inactive reviews from public users
  if (!review.active && req.user?.role !== "admin") {
    return next(new AppError("No review found with this ID", 404));
  }

  // 5) Return only required fields
  const reviewData = {
    _id: review._id,
    name: review.name,
    photo: review.photo,
    review: review.review,
  };

  res.status(200).json({
    status: "success",
    data: {
      review: reviewData,
    },
  });
});

// Update a review
exports.updateReview = catchAsync(async (req, res, next) => {
  // 1) Validate review ID
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid review ID", 400));
  }

  // 2) Allow only specific fields
  const allowedFields = ["name", "photo", "review", "active"];

  const updateData = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  // 3) Update review
  const review = await Review.findByIdAndUpdate(req.params.id, updateData, {
    returnDocument: "after",
    runValidators: true,
  });

  // 4) Check if review exists
  if (!review) {
    return next(new AppError("No review found with this ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      review,
    },
  });
});

// Delete a review
exports.deleteReview = catchAsync(async (req, res, next) => {
  // 1) Validate review ID
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid review ID", 400));
  }

  // 2) Delete review
  const review = await Review.findByIdAndDelete(req.params.id);

  // 3) Check if review exists
  if (!review) {
    return next(new AppError("No review found with this ID", 404));
  }

  res.status(204).json({
    status: "success",
    data: null,
  });
});
