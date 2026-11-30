const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

// Upload Profile Image
const uploadProfileImage = async (req, res) => {
    try {
        // Check image
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        // Get logged-in user ID
        const userId = req.user.id;

        // Upload image to Cloudinary
        const uploadResult = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                {
                    folder: "shopnest/profile-images",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            ).end(req.file.buffer);
        });

        // Save image URL in MongoDB
        const user = await User.findByIdAndUpdate(
            userId,
            {
                profileImage: uploadResult.secure_url
            },
            {
                new: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Send JSON response
        return res.status(200).json({
            success: true,
            message: "Profile image uploaded successfully",
            profileImage: user.profileImage,
            user
        });

    } catch (error) {
        console.error("Profile image upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Profile image upload failed"
        });
    }
};

module.exports = {
    uploadProfileImage
};