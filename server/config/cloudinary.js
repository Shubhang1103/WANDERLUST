const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

// Configure Cloudinary credentials
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "mock_cloud",
    api_key: process.env.CLOUDINARY_API_KEY || "mock_key",
    api_secret: process.env.CLOUDINARY_API_SECRET || "mock_secret"
});

// Configure Multer Cloudinary storage engine
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "wanderlust_listings",
        allowed_formats: ["jpg", "png", "jpeg", "webp"]
    }
});

module.exports = {
    cloudinary,
    storage
};
