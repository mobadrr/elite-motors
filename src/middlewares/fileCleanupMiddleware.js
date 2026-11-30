const fs = require("fs/promises");

const cleanupUploadedFiles = async (err, req, res, next) => {
  const uploadedFiles = req.uploadedImagePaths || [];

  await Promise.all(
    uploadedFiles.map(async (filePath) => {
      try {
        await fs.unlink(filePath);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("Failed to delete uploaded file:", cleanupError);
        }
      }
    }),
  );

  next(err);
};

module.exports = cleanupUploadedFiles;
