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
    console.error("Fetch template media error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

