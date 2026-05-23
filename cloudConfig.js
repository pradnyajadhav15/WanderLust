// config/cloudinary.js

const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

// ── Validate required environment variables at startup
const REQUIRED_ENV_VARS = ["CLOUD_NAME", "CLOUD_API_KEY", "CLOUD_API_SECRET"];

for (const key of REQUIRED_ENV_VARS) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

// ── Configure Cloudinary
cloudinary.config({
  cloud_name:  process.env.CLOUD_NAME,
  api_key:     process.env.CLOUD_API_KEY,
  api_secret:  process.env.CLOUD_API_SECRET,
  secure:      true, // always use HTTPS URLs
});

// ── Multer-compatible storage for listing images
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:          "wanderlust/listings",
    allowed_formats: ["png", "jpg", "jpeg", "webp"],
    transformation:  [
      { width: 1200, height: 800, crop: "limit" }, // cap resolution
      { quality: "auto", fetch_format: "auto" },   // auto-optimize format & quality
    ],
  },
});

module.exports = { cloudinary, storage };