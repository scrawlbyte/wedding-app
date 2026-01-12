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
  { params }: { params: Promise<{ inviterUserId: string }> }
) {
  try {
    await connectMongoDB();

    const { inviterUserId } = await params;

    if (!inviterUserId) {
      return NextResponse.json(
        { success: false, message: "InviterUserId is required" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(inviterUserId)) {
      return NextResponse.json(
        { success: false, message: "Invalid inviterUserId" },
        { status: 400 }
      );
    }

    // Fetch ALL media where:
    // 1. inviterUserId matches (guest uploads via invite)
    // 2. OR userId matches (user's own uploads)
    // This gets all media the user has access to (their own + guest uploads)
    const userIdObjectId = new mongoose.Types.ObjectId(inviterUserId);
    const media = await MediaModel.find({
      $or: [
        { inviterUserId: userIdObjectId },
        { userId: userIdObjectId }
      ]
    }).sort({
      createdAt: -1,
    });

    console.log(`📸 Found ${media.length} media items for userId: ${inviterUserId} (own uploads + guest uploads)`);
    console.log(`🔍 Query filter: inviterUserId=${inviterUserId} OR userId=${inviterUserId}`);
    if (media.length > 0) {
      console.log(`📋 Sample media userIds:`, media.slice(0, 3).map(m => ({
        mediaId: m._id,
        userId: m.userId?.toString(),
        inviterUserId: m.inviterUserId?.toString(),
        templateId: m.templateId
      })));
    }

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
    console.error("Fetch inviter media error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

