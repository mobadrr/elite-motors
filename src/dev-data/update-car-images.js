const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

const Car = require("../models/carModel");

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const DB = process.env.DATABASE;

const carsImages = [
  {
    name: "Nissan Sunny",
    year: 2022,
    image: "nissan-sunny-2022-1.jpg",
  },
  {
    name: "MG 5",
    year: 2023,
    image: "mg-5-2023-1.jpg",
  },
  {
    name: "Hyundai Elantra AD",
    year: 2021,
    image: "hyundai-elantra-ad-2021-1.jpg",
  },
  {
    name: "Kia Cerato",
    year: 2021,
    image: "kia-cerato-2021-1.jpg",
  },
  {
    name: "Toyota Corolla",
    year: 2023,
    image: "toyota-corolla-2023-1.jpg",
  },
  {
    name: "Skoda Octavia A8",
    year: 2022,
    image: "skoda-octavia-a8-2022-1.jpg",
  },
  {
    name: "Peugeot 3008",
    year: 2022,
    image: "peugeot-3008-2022-1.jpg",
  },
  {
    name: "Volkswagen Passat",
    year: 2020,
    image: "volkswagen-passat-2020-1.jpg",
  },
  {
    name: "BMW 320i",
    year: 2021,
    image: "bmw-320i-2021-1.jpg",
  },
  {
    name: "Mercedes-Benz C180",
    year: 2022,
    image: "mercedes-c180-2022-1.jpg",
  },
  {
    name: "Audi A4",
    year: 2021,
    image: "audi-a4-2021-1.jpg",
  },
  {
    name: "Mercedes-Benz E200",
    year: 2020,
    image: "mercedes-e200-2020-1.jpg",
  },
];

const updateCarImages = async () => {
  try {
    if (!DB) {
      throw new Error("DATABASE is missing from .env");
    }

    const imagesDirectory = path.resolve(__dirname, "../public/img/cars");

    // Check that all image files exist before updating the database
    for (const car of carsImages) {
      const imagePath = path.join(imagesDirectory, car.image);

      if (!fs.existsSync(imagePath)) {
        throw new Error(`Image file not found: ${car.image}`);
      }
    }

    await mongoose.connect(DB);
    console.log("DB connection successful!");

    // Check that all 12 cars exist before updating any of them
    for (const car of carsImages) {
      const existingCar = await Car.findOne({
        name: car.name,
        year: car.year,
      });

      if (!existingCar) {
        throw new Error(`Car not found: ${car.name} (${car.year})`);
      }
    }

    // Update the image path for each car
    for (const car of carsImages) {
      await Car.findOneAndUpdate(
        {
          name: car.name,
          year: car.year,
        },
        {
          images: [`/img/cars/${car.image}`],
        },
        {
          runValidators: true,
        },
      );

      console.log(`Image updated: ${car.name}`);
    }

    console.log("All 12 car images updated successfully!");
  } catch (error) {
    console.error("Image update failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

updateCarImages();
