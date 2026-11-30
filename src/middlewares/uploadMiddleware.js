const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const crypto = require("crypto");
const AppError = require("../utils/AppError");

// Store uploaded files temporarily in memory
const multerStorage = multer.memoryStorage();

// Accept image files only
const multerFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError("Only JPEG, PNG, and WebP images are allowed.", 400),
      false,
    );
  }
};

// Configure Multer
const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// Receive up to 5 car images
exports.uploadCarImages = upload.array("images", 5);

// Process and save uploaded images
exports.resizeCarImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next();
    }

    const images = [];
    req.uploadedImagePaths = [];

    await Promise.all(
      req.files.map(async (file) => {
        const filename = `car-${crypto.randomUUID()}.jpeg`;

        const imagePath = path.join(__dirname, "../public/img/cars", filename);

        req.uploadedImagePaths.push(imagePath);

        await sharp(file.buffer)
          .resize(2000, 1333, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .jpeg({ quality: 90 })
          .toFile(imagePath);

        images.push(`/img/cars/${filename}`);
      }),
    );

    req.body.images = images;

    next();
  } catch (error) {
    next(error);
  }
};

// Receive a single user profile photo
exports.uploadUserPhoto = upload.single("photo");

// Process and save user profile photo
exports.resizeUserPhoto = async (req, res, next) => {
  try {
    if (!req.file) return next();

    const filename = `user-${crypto.randomUUID()}.jpeg`;

    const imagePath = path.join(__dirname, "../public/img/users", filename);

    req.uploadedImagePaths = req.uploadedImagePaths || [];
    req.uploadedImagePaths.push(imagePath);

    await sharp(req.file.buffer)
      .resize(500, 500, {
        fit: "cover",
      })
      .jpeg({ quality: 90 })
      .toFile(imagePath);

    req.body.photo = `/img/users/${filename}`;

    next();
  } catch (error) {
    next(error);
  }
};
