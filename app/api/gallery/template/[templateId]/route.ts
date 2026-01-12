import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import mongoose, { Schema, model, models } from "mongoose";

const MediaSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    mediaPath: { type: String, required: true },
    thumbnailPath: { type: String, required: false }, // Optimized thumbnail for fast loading
    mediaType: { type: String, enum: ["image", "video"], required: true },
    inviterUserId: { type: Schema.Types.ObjectId, ref: "User", required: false },
  },
  { timestamps: true }
);

const MediaModel = models.Media || model("Media", MediaSchema);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId"); // Optional: filter by user

    if (!templateId) {
      return NextResponse.json(
        { success: false, message: "TemplateId is required" },
        { status: 400 }
      );
    }

    // Build query: filter by templateId and optionally by userId/inviterUserId
    let query: any = { templateId };
    
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      // Only show media where:
      // 1. inviterUserId matches (guest uploads via user's invite)
      // 2. OR userId matches (user's own uploads)
      query = {
        templateId,
        $or: [
          { inviterUserId: new mongoose.Types.ObjectId(userId) },
          { userId: new mongoose.Types.ObjectId(userId) }
        ]
      };
    }

    // Fetch media for this templateId (filtered by user if userId provided)
    const media = await MediaModel.find(query).sort({
      createdAt: -1,
    });

    console.log(`📸 Found ${media.length} media items for templateId: ${templateId}${userId ? `, userId: ${userId}` : ''}`);

    // Helper function to generate optimized thumbnail URL from Cloudinary URL
    const generateThumbnailUrl = (url: string, mediaType: string) => {
      if (!url || !url.includes('cloudinary')) return url;
      if (mediaType === 'video') {
        // For videos, generate a poster image from the first frame
        return url.replace('/upload/', '/upload/w_400,h_400,c_fill,so_0/').replace(/\.[^.]+$/, '.jpg');
      }
      // For images, generate optimized thumbnail
      return url.replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:low,f_auto/');
    };

    // Helper function to generate optimized display URL
    const generateOptimizedUrl = (url: string, mediaType: string) => {
      if (!url || !url.includes('cloudinary') || mediaType === 'video') return url;
      // For images, add auto quality and format for optimal delivery
      return url.replace('/upload/', '/upload/q_auto,f_auto/');
    };

    // Convert to plain objects with string IDs and include timestamps + thumbnails
    const mediaWithStringId = media.map((item) => ({
      _id: item._id.toString(),
      userId: item.userId.toString(),
      templateId: item.templateId,
      imagePath: generateOptimizedUrl(item.mediaPath, item.mediaType), // Keep as imagePath for backwards compatibility
      mediaPath: generateOptimizedUrl(item.mediaPath, item.mediaType),
      thumbnailPath: item.thumbnailPath || generateThumbnailUrl(item.mediaPath, item.mediaType),
      mediaType: item.mediaType,
      inviterUserId: item.inviterUserId ? item.inviterUserId.toString() : null,
      createdAt: item.createdAt,
    }));

    return NextResponse.json({ success: true, images: mediaWithStringId });
  } catch (error: any) {
    console.error("Fetch template media error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

