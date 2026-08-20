const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
});

const { v2: cloudinary } = require("cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function testCloudinary() {
  try {
    console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
    console.log("API Key:", process.env.CLOUDINARY_API_KEY);

    const result = await cloudinary.api.ping();

    console.log("Cloudinary connection successful");
    console.log(result);

    process.exit(0);
  } catch (error) {
    console.error("Cloudinary connection failed");
    console.error(error);

    process.exit(1);
  }
}

testCloudinary();