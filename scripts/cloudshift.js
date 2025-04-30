const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");
const Upload = require("../models/Upload.ts"); // Adjust the path to your Upload model

dotenv.config(); // Load environment variables

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// MongoDB connection
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log("Connected to MongoDB successfully.");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
};

// Migrate files to Cloudinary
const migrateFiles = async () => {
  try {
    // Fetch all uploads from MongoDB that don't have Cloudinary URL yet
    const uploads = await Upload.find({ cloudinaryUrl: { $exists: false } });
    

    if (uploads.length === 0) {
      console.log("No uploads found to migrate.");
      return;
    }

    console.log(uploads, "Uploads in mongodb ")

    // Iterate over each upload and upload it to Cloudinary
    for (const upload of uploads) {
      const filePath = upload.fileURL;

      try {
        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(filePath, {
          folder: "uploaded_files", // Specify folder in Cloudinary
          public_id: upload.fileName.split(".")[0], // Use the filename (without extension) as the public ID
        });

        // Save Cloudinary URL back to MongoDB
        upload.cloudinaryUrl = result.secure_url;
        await upload.save();

        console.log(`✅ Uploaded: ${upload.fileName} -> ${result.secure_url}`);
      } catch (err) {
        console.error(`❌ Failed to upload ${upload.fileName}: ${err.message}`);
      }
    }
  } catch (err) {
    console.error("Error during migration:", err.message);
  }
};

// Run the script
const runMigration = async () => {
  await connectMongoDB();
  await migrateFiles();
};

runMigration();
