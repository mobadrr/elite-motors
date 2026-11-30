const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Email = require("../utils/email");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const fs = require("fs/promises");
const path = require("path");

// Create JWT Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Generate password reset token
const createPasswordResetToken = (user) => {
  // 1) Generate random token
  const resetToken = crypto.randomBytes(32).toString("hex");

  // 2) Hash the token
  user.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // 3) Set token expiration (10 minutes)
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  // 4) Return the original token
  return resetToken;
};

// Signup
exports.signup = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });

  // Return only safe user information
  const safeUser = {
    id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    createdAt: newUser.createdAt,
  };

  res.status(201).json({
    status: "success",
    data: {
      user: safeUser,
    },
  });
});

// Login

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) Check if email and password exist
  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }

  // 2) Check if user exists and password is correct
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }

  // 3) Generate JWT
  const token = signToken(user._id);

  // 4) Set cookie expiration
  const cookieOptions = {
    expires: new Date(
      Date.now() +
        Number(process.env.JWT_COOKIE_EXPIRES_IN) * 24 * 60 * 60 * 1000,
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  // 5) Send JWT in an HttpOnly cookie
  res.cookie("jwt", token, cookieOptions);

  // 6) Send safe user information
  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// Forgot password
exports.forgotPassword = catchAsync(async (req, res, next) => {
  // 1) Find user by email
  const user = await User.findOne({ email: req.body.email });

  // Return a generic response if the email doesn't exist
  if (!user) {
    return res.status(200).json({
      status: "success",
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
  }

  // 2) Generate reset token
  const resetToken = createPasswordResetToken(user);

  // 3) Save hashed token and expiration date
  await user.save({ validateBeforeSave: false });

  // 4) Create reset URL
  const resetURL = `${req.protocol}://${req.get("host")}/reset-password/${resetToken}`;

  // 5) Send password reset email
  try {
    await new Email(user, resetURL).sendPasswordReset();
  } catch (emailError) {
    // Clear reset token if email sending fails
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        "There was an error sending the password reset email. Please try again later.",
        500,
      ),
    );
  }

  // 6) Send response
  res.status(200).json({
    status: "success",
    message:
      "If an account with that email exists, a reset link has been sent.",
  });
});

// Reset password
exports.resetPassword = catchAsync(async (req, res, next) => {
  // 1) Hash the token from the URL
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  // 2) Find user with a valid reset token
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  // 3) Check if token is valid
  if (!user) {
    return next(new AppError("Token is invalid or has expired", 400));
  }

  // 4) Update password
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordChangedAt = Date.now() - 1000;

  // 5) Clear reset token
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  // 6) Generate new JWT
  const token = signToken(user._id);

  // 7) Send response
  res.status(200).json({
    status: "success",
    token,
    message: "Password reset successfully",
  });
});

// Get current logged-in user

exports.getMe = catchAsync(async (req, res, next) => {
  const user = req.user;

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        photo: user.photo,
        createdAt: user.createdAt,
      },
    },
  });
});

// Update current logged-in user
exports.updateMe = catchAsync(async (req, res, next) => {
  const allowedFields = ["name", "email", "photo"];

  const isInvalidField = Object.keys(req.body).some(
    (field) => !allowedFields.includes(field),
  );

  if (isInvalidField) {
    return next(
      new AppError("You can only update your name, email, or photo", 400),
    );
  }

  const allowedUpdates = {};

  if (req.body.name !== undefined) {
    allowedUpdates.name = req.body.name;
  }

  if (req.body.email !== undefined) {
    allowedUpdates.email = req.body.email;
  }

  if (req.body.photo !== undefined) {
    allowedUpdates.photo = req.body.photo;
  }

  if (Object.keys(allowedUpdates).length === 0) {
    return next(
      new AppError("Please provide a name, email, or photo to update", 400),
    );
  }

  // Keep the old photo path
  const oldPhoto = req.user.photo;

  // Update user in database
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    allowedUpdates,
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  // Delete old photo after successful database update
  if (req.file && oldPhoto && oldPhoto !== "/img/users/default.jpg") {
    const oldFilename = path.basename(oldPhoto);

    if (oldFilename.startsWith("user-") && oldFilename.endsWith(".jpeg")) {
      const oldImagePath = path.join(
        __dirname,
        "../public/img/users",
        oldFilename,
      );

      try {
        await fs.unlink(oldImagePath);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error("Failed to delete old profile photo:", error);
        }
      }
    }
  }

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        photo: updatedUser.photo,
        createdAt: updatedUser.createdAt,
      },
    },
  });
});

// Update current user's password

exports.updateMyPassword = catchAsync(async (req, res, next) => {
  // 1) Get user from database with password
  const user = await User.findById(req.user._id).select("+password");

  // 2) Check if current password is correct
  if (!(await user.correctPassword(req.body.currentPassword, user.password))) {
    return next(new AppError("Your current password is incorrect", 401));
  }

  // 3) Update password
  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordChangedAt = Date.now() - 1000;

  await user.save();

  // 4) Generate new JWT
  const token = signToken(user._id);

  // 5) Set new JWT cookie
  const cookieOptions = {
    expires: new Date(
      Date.now() +
        Number(process.env.JWT_COOKIE_EXPIRES_IN) * 24 * 60 * 60 * 1000,
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  res.cookie("jwt", token, cookieOptions);

  // 6) Send response
  res.status(200).json({
    status: "success",
    message: "Password updated successfully",
  });
});

// Logout

exports.logout = (req, res) => {
  res.clearCookie("jwt", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};
