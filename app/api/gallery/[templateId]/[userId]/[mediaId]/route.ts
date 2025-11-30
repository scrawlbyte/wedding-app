import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../../lib/mongodb";
import mongoose, { Schema, model, models } from "mongoose";
import User from "../../../../../../models/User";
import cloudinary from "../../../../../../lib/cloudinary";

const MediaSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    mediaPath: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "video"], required: true },
  },
  { timestamps: true }
);

const MediaModel = models.Media || model("Media", MediaSchema);

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string; userId: string; mediaId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId, userId, mediaId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(mediaId)) {
      return NextResponse.json(
        { success: false, message: "Invalid mediaId" },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Find the media item
    const media = await MediaModel.findOne({
      _id: mediaId,
      userId: user._id,
      templateId,
    });

    if (!media) {
      return NextResponse.json(
        { success: false, message: "Media not found" },
        { status: 404 }
      );
    }

    // Delete from Cloudinary (optional - you may want to keep files in Cloudinary)
    // Extract public_id from Cloudinary URL if needed
    try {
      const urlParts = media.mediaPath.split("/");
      const publicIdWithExtension = urlParts.slice(-2).join("/").split(".")[0];
      const publicId = `wedding_gallery/${publicIdWithExtension}`;
      
      await cloudinary.uploader.destroy(publicId, {
        resource_type: media.mediaType === "video" ? "video" : "image",
      });
    } catch (cloudinaryError) {
      console.error("Cloudinary delete error (non-critical):", cloudinaryError);
      // Continue with database deletion even if Cloudinary deletion fails
    }

    // Delete from database
    await MediaModel.findByIdAndDelete(mediaId);

    return NextResponse.json({
      success: true,
      message: "Media deleted successfully",
    });
  } catch (error: any) {
    console.error("Delete media error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Error deleting media" },
      { status: 500 }
    );
  }
}

