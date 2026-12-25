const path = require("path");
const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const AppError = require("./utils/AppError");
const globalErrorHandler = require("./controllers/errorController");
const carRouter = require("./routes/carRoutes");
const viewRouter = require("./routes/viewRoutes");
const userRouter = require("./routes/userRoutes");
const reviewRouter = require("./routes/reviewRoutes");
const adminRouter = require("./routes/adminRoutes");
const cleanupUploadedFiles = require("./middlewares/fileCleanupMiddleware");

const app = express();

app.use(cookieParser());

// 1) VIEW ENGINE (Pug)
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// 2) GLOBAL MIDDLEWARES
app.use(express.static(path.join(__dirname, "public")));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          "https://images.unsplash.com",
          "https://api.mapbox.com",
          "https://*.tiles.mapbox.com",
        ],
        scriptSrc: ["'self'", "https://api.mapbox.com"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
          "https://api.mapbox.com",
        ],
        connectSrc: [
          "'self'",
          "blob:", // textures stored inside the 3D car model
          "https://api.mapbox.com",
          "https://events.mapbox.com",
          "https://*.tiles.mapbox.com",
        ],
        workerSrc: ["'self'", "blob:"],
      },
    },
  }),
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(express.json());
// Express 5 compatibility for express-mongo-sanitize
app.use((req, res, next) => {
  Object.defineProperty(req, "query", {
    value: req.query,
    writable: true,
    configurable: true,
    enumerable: true,
  });

  next();
});

app.use(mongoSanitize());

// 3) ROUTES
app.use("/", viewRouter);
app.use("/api/v1/cars", carRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/admin", adminRouter);

// 4) 404 Handler
app.all(/(.*)/, (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// 5) Cleanup uploaded files if an error occurs
app.use(cleanupUploadedFiles);

// 6) Global Error Handling Middleware
app.use(globalErrorHandler);

module.exports = app;
