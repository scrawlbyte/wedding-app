import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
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

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();

    const { searchParams } = new URL(request.url);
    const templateIds = searchParams.get("templateIds"); // Comma-separated template IDs

    if (!templateIds) {
      return NextResponse.json(
        { success: false, message: "templateIds query parameter is required" },
        { status: 400 }
      );
    }

    // Parse comma-separated template IDs
    const templateIdArray = templateIds.split(",").map(id => id.trim()).filter(id => id);

    if (templateIdArray.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one templateId is required" },
        { status: 400 }
      );
    }

    // Fetch ALL media for the specified templates (from all users)
    const media = await MediaModel.find({
      templateId: { $in: templateIdArray }
    }).sort({
      createdAt: -1,
    });

    console.log(`📸 Found ${media.length} media items for templates: ${templateIdArray.join(", ")} (all users)`);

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
    console.error("Fetch all media error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

