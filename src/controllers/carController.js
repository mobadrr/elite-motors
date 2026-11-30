const Car = require("../models/carModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const path = require("path");
const fs = require("fs/promises");

// Get all cars
exports.getAllCars = catchAsync(async (req, res, next) => {
  const cars = await Car.find().sort({ createdAt: -1 });

  res.status(200).json({
    status: "success",
    results: cars.length,
    data: { cars },
  });
});

// Get a single car
exports.getCar = catchAsync(async (req, res, next) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return next(new AppError("No car found with that ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: { car },
  });
});

// Create a car
exports.createCar = catchAsync(async (req, res, next) => {
  const newCar = await Car.create(req.body);

  res.status(201).json({
    status: "success",
    data: { car: newCar },
  });
});

// Update a car
exports.updateCar = catchAsync(async (req, res, next) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return res.status(404).json({
      status: "fail",
      message: "No car found with this ID",
    });
  }

  const updatedData = { ...req.body };

  if (req.files?.length) {
    updatedData.images = [...car.images, ...req.body.images];
  }

  const updatedCar = await Car.findByIdAndUpdate(req.params.id, updatedData, {
    returnDocument: "after",
    runValidators: true,
  });

  res.status(200).json({
    status: "success",
    data: { car: updatedCar },
  });
});

// Delete a car image
exports.deleteCarImage = catchAsync(async (req, res, next) => {
  const { id, imageIndex } = req.params;

  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return next(new AppError("Invalid car ID", 400));
  }

  const index = Number(imageIndex);

  if (!Number.isInteger(index) || index < 0) {
    return next(new AppError("Invalid image index", 400));
  }

  const car = await Car.findById(id);

  if (!car) {
    return next(new AppError("No car found with that ID", 404));
  }

  if (index >= car.images.length) {
    return next(new AppError("Image not found", 404));
  }

  const imagePath = car.images[index];

  if (!imagePath.startsWith("/img/cars/")) {
    return next(new AppError("Invalid image path", 400));
  }

  car.images.splice(index, 1);
  await car.save();

  const filePath = path.join(
    __dirname,
    "../public",
    imagePath.replace(/^\//, ""),
  );

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  res.status(200).json({
    status: "success",
    data: { car },
  });
});

// Delete a car
exports.deleteCar = catchAsync(async (req, res, next) => {
  const car = await Car.findByIdAndDelete(req.params.id);

  if (!car) {
    return next(new AppError("No car found with that ID", 404));
  }

  res.status(204).json({
    status: "success",
    data: null,
  });
});
