const fs = require("fs");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

const Car = require("../models/carModel");
const User = require("../models/userModel");
const Review = require("../models/reviewModel");

dotenv.config({ path: "./.env" });

const DB = process.env.DATABASE;

const cars = JSON.parse(
  fs.readFileSync(`${__dirname}/data/cars.json`, "utf-8"),
);

const users = JSON.parse(
  fs.readFileSync(`${__dirname}/data/users.json`, "utf-8"),
);

const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/data/reviews.json`, "utf-8"),
);

const importData = async () => {
  try {
    await mongoose.connect(DB);
    console.log("DB connection successful!");

    // 1. Import users without duplicates
    for (const userData of users) {
      const existingUser = await User.findOne({
        email: userData.email,
      });

      if (!existingUser) {
        await User.create(userData);
        console.log(`User created: ${userData.email}`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

    // 2. Import cars without duplicates
    for (const carData of cars) {
      const existingCar = await Car.findOne({
        name: carData.name,
        year: carData.year,
      });

      if (!existingCar) {
        await Car.create(carData);
        console.log(`Car created: ${carData.name}`);
      } else {
        console.log(`Car already exists: ${carData.name}`);
      }
    }

    // 3. Import reviews and link them to users
    for (const reviewData of reviews) {
      const user = await User.findOne({
        email: reviewData.email,
      });

      if (!user) {
        console.log(`User not found for review: ${reviewData.email}`);
        continue;
      }

      const existingReview = await Review.findOne({
        user: user._id,
        review: reviewData.review,
      });

      if (!existingReview) {
        await Review.create({
          name: user.name,
          user: user._id,
          photo: user.photo,
          review: reviewData.review,
          active: reviewData.active,
        });

        console.log(`Review created for: ${user.name}`);
      } else {
        console.log(`Review already exists for: ${user.name}`);
      }
    }

    console.log("All data successfully loaded!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Data import failed:");
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

const deleteData = async () => {
  try {
    await mongoose.connect(DB);
    console.log("DB connection successful!");

    await Car.deleteMany();

    console.log("Cars successfully deleted!");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

if (process.argv[2] === "--import") {
  importData();
} else if (process.argv[2] === "--delete") {
  deleteData();
} else {
  console.log("Please specify --import or --delete");
  process.exit(1);
}
