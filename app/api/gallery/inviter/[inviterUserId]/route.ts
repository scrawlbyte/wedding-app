import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import mongoose, { Schema, model, models } from "mongoose";

const MediaSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    mediaPath: { type: String, required: true },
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

    // Convert to plain objects with string IDs and include timestamps
    const mediaWithStringId = media.map((item) => ({
      _id: item._id.toString(),
      userId: item.userId.toString(),
      templateId: item.templateId,
      imagePath: item.mediaPath, // Keep as imagePath for backwards compatibility
      mediaPath: item.mediaPath,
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

