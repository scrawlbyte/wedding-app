import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import mongoose from "mongoose";

// Schema for uploaded media (matches the one in gallery routes)
const MediaSchema = new mongoose.Schema({
  userId: String,
  templateId: String,
  imagePath: String,
  mediaPath: String,
  mediaType: { type: String, default: "image" },
  thumbnailPath: String,
  inviterUserId: String,
  uploadedAt: { type: Date, default: Date.now },
});

// Generate thumbnail URL from Cloudinary URL
function generateThumbnailUrl(mediaPath: string, mediaType: string): string {
  if (!mediaPath) return "";
  
  if (mediaType === "video") {
    // For videos: generate poster image from first frame
    // w_400,h_400,c_fill,so_0 = width 400, height 400, crop fill, start offset 0 (first frame)
    // Convert to jpg for poster
    return mediaPath
      .replace('/upload/', '/upload/w_400,h_400,c_fill,so_0,f_jpg/')
      .replace(/\.[^.]+$/, '.jpg');
  } else {
    // For images: resize and optimize
    // w_400,h_400,c_fill,q_auto:good,f_auto = width 400, height 400, crop fill, auto quality, auto format
    return mediaPath.replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:good,f_auto/');
  }
}

export async function POST(req: Request) {
  try {
    // Optional: Add a secret key check for security
    const { secret, dryRun = false } = await req.json().catch(() => ({}));
    
    // You can set this in your environment variables for security
    const MIGRATION_SECRET = process.env.MIGRATION_SECRET || "wedding-thumbnail-migration-2024";
    
    if (secret !== MIGRATION_SECRET) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Provide correct secret." },
        { status: 401 }
      );
    }

    await connectMongoDB();

    // Get or create the model
    const Upload = mongoose.models.Upload || mongoose.model("Upload", MediaSchema);

    // Find all media without thumbnails
    const mediaWithoutThumbnails = await Upload.find({
      $or: [
        { thumbnailPath: { $exists: false } },
        { thumbnailPath: null },
        { thumbnailPath: "" }
      ]
    });

    console.log(`Found ${mediaWithoutThumbnails.length} media items without thumbnails`);

    if (dryRun) {
      // Just return the count without making changes
      return NextResponse.json({
        success: true,
        message: "Dry run completed",
        totalFound: mediaWithoutThumbnails.length,
        preview: mediaWithoutThumbnails.slice(0, 5).map((m: any) => ({
          id: m._id,
          mediaPath: m.mediaPath || m.imagePath,
          mediaType: m.mediaType || "image",
          wouldGenerateThumbnail: generateThumbnailUrl(m.mediaPath || m.imagePath, m.mediaType || "image")
        }))
      });
    }

    // Update each media item with generated thumbnail
    let updatedCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    for (const media of mediaWithoutThumbnails) {
      try {
        const mediaPath = media.mediaPath || media.imagePath;
        const mediaType = media.mediaType || "image";
        
        if (!mediaPath) {
          errors.push(`Media ${media._id}: No media path found`);
          errorCount++;
          continue;
        }

        const thumbnailPath = generateThumbnailUrl(mediaPath, mediaType);

        await Upload.updateOne(
          { _id: media._id },
          { $set: { thumbnailPath } }
        );

        updatedCount++;
      } catch (err: any) {
        errors.push(`Media ${media._id}: ${err.message}`);
        errorCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Thumbnail migration completed",
      totalFound: mediaWithoutThumbnails.length,
      updatedCount,
      errorCount,
      errors: errors.slice(0, 10) // Return first 10 errors only
    });

  } catch (error: any) {
    console.error("Thumbnail migration error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Migration failed" },
      { status: 500 }
    );
  }
}

// GET endpoint to check migration status
export async function GET(req: Request) {
  try {
    await connectMongoDB();

    const Upload = mongoose.models.Upload || mongoose.model("Upload", MediaSchema);

    const totalMedia = await Upload.countDocuments();
    const withThumbnails = await Upload.countDocuments({
      thumbnailPath: { $exists: true, $nin: [null, ""] }
    });
    const withoutThumbnails = await Upload.countDocuments({
      $or: [
        { thumbnailPath: { $exists: false } },
        { thumbnailPath: null },
        { thumbnailPath: "" }
      ]
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalMedia,
        withThumbnails,
        withoutThumbnails,
        percentageComplete: totalMedia > 0 ? Math.round((withThumbnails / totalMedia) * 100) : 100
      }
    });

  } catch (error: any) {
    console.error("Migration status error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to get status" },
      { status: 500 }
    );
  }
}

