const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    error: err,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  // Operational, trusted error
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  // Programming or unknown error
  return res.status(500).json({
    status: "error",
    message: "Something went wrong!",
  });
};

// Handle invalid MongoDB ObjectId
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;

  return {
    statusCode: 400,
    status: "fail",
    message,
    isOperational: true,
  };
};

// Handle duplicate fields
const handleDuplicateFieldsDB = () => ({
  statusCode: 409,
  status: "fail",
  message: "An account with this email already exists.",
  isOperational: true,
});

// Handle Mongoose validation errors
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);

  const message = `Invalid input data. ${errors.join(". ")}`;

  return {
    statusCode: 400,
    status: "fail",
    message,
    isOperational: true,
  };
};

// Handle invalid JWT
const handleJWTError = () => ({
  statusCode: 401,
  status: "fail",
  message: "Invalid token. Please log in again!",
  isOperational: true,
});

// Handle expired JWT
const handleJWTExpiredError = () => ({
  statusCode: 401,
  status: "fail",
  message: "Your token has expired! Please log in again.",
  isOperational: true,
});

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  let error = { ...err, name: err.name, message: err.message };

  if (process.env.NODE_ENV === "production") {
    if (error.name === "CastError") {
      error = handleCastErrorDB(error);
    }

    if (error.code === 11000) {
      error = handleDuplicateFieldsDB();
    }

    if (error.name === "ValidationError") {
      error = handleValidationErrorDB(error);
    }

    if (error.name === "JsonWebTokenError") {
      error = handleJWTError();
    }

    if (error.name === "TokenExpiredError") {
      error = handleJWTExpiredError();
    }

    sendErrorProd(error, res);
  } else {
    sendErrorDev(error, res);
  }
};
