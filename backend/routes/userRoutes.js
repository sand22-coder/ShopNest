const express = require("express");
const multer = require("multer");

const router = express.Router();

const { uploadProfileImage } = require("../controllers/userController");

// Import your existing authentication middleware
const { protect } = require("../middleware/authMiddleware");

// Multer configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed"));
        }
    }
});

// Profile image upload route
router.put(
    "/profile",
    protect,
    upload.single("profileImage"),
    uploadProfileImage
);

module.exports = router;