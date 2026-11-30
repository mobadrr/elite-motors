const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "A car must have a name"],
      trim: true,
    },

    brand: {
      type: String,
      required: [true, "A car must have a brand"],
      trim: true,
    },

    model: {
      type: String,
      required: [true, "A car must have a model"],
      trim: true,
    },

    year: {
      type: Number,
      required: [true, "A car must have a manufacturing year"],
      max: [
        new Date().getFullYear(),
        "Manufacturing year cannot be in the future",
      ],
    },

    price: {
      type: Number,
      required: [true, "A car must have a price"],
    },

    mileage: {
      type: Number,
      required: [true, "A car must have mileage"],
    },

    condition: {
      type: String,
      enum: ["New", "Used"],
      required: [true, "A car must have a condition"],
    },

    transmission: {
      type: String,
      enum: ["Automatic", "Manual"],
      required: [true, "A car must have a transmission type"],
    },

    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Hybrid", "Electric"],
      required: [true, "A car must have a fuel type"],
    },

    engine: {
      type: String,
      trim: true,
    },

    horsepower: Number,

    description: {
      type: String,
      required: [true, "A car must have a description"],
      trim: true,
    },

    images: {
      type: [String],
      validate: {
        validator: (images) => images.length > 0,
        message: "A car must have at least one image",
      },
    },

    featured: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["Available", "Sold"],
      default: "Available",
    },
  },
  {
    timestamps: true,
  },
);

const Car = mongoose.model("Car", carSchema);

module.exports = Car;
