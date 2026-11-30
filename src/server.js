const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`App running on port ${PORT}...`);
    });
  } catch (error) {
    console.error("Failed to start server:");
    console.error(error.message);
    process.exit(1);
  }
};

console.log("Server NODE_ENV:", process.env.NODE_ENV);

startServer();
