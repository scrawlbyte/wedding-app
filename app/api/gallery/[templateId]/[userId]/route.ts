import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import mongoose, { Schema, model, models } from "mongoose";
import User from "../../../../../models/User";
import Invite from "../../../../../models/Invite";
import cloudinary from "../../../../../lib/cloudinary";

const MediaSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    mediaPath: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "video"], required: true },
    inviterUserId: { type: Schema.Types.ObjectId, ref: "User", required: false }, // Optional: for guest uploads via invite
  },
  { timestamps: true }
);

const MediaModel = models.Media || model("Media", MediaSchema);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string; userId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId, userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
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

    const data = await request.formData();
    const files = data.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json(
        { success: false, message: "No files uploaded" },
        { status: 400 }
      );
    }

    // Check if templateId is an inviteId and get inviterUserId
    let inviterUserId = null;
    const invite = await Invite.findOne({ inviteId: templateId });
    if (invite) {
      inviterUserId = invite.inviterUserId;
      console.log("📧 Found invite, inviterUserId:", inviterUserId);
    }

    const maxImageSize = 20 * 1024 * 1024; // 20MB
    const maxVideoSize = 100 * 1024 * 1024;
    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/gif",
    ];
    const allowedVideoTypes = [
      "video/mp4",
      "video/mov",
      "video/webm",
      "video/avi",
    ];

    const mediaDocs: any[] = [];

    for (const file of files) {
      if (!(file instanceof File)) continue;

      const isImage = allowedImageTypes.includes(file.type);
      const isVideo = allowedVideoTypes.includes(file.type);

      if (!isImage && !isVideo) {
        return NextResponse.json(
          { success: false, message: `Invalid file type: ${file.type}` },
          { status: 400 }
        );
      }

      if (isImage && file.size > maxImageSize) {
        return NextResponse.json(
          { success: false, message: `${file.name} exceeds 20MB limit` },
          { status: 400 }
        );
      }

      if (isVideo && file.size > maxVideoSize) {
        return NextResponse.json(
          { success: false, message: `${file.name} exceeds 100MB limit` },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const timestamp = Date.now();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
      const fileName = `media-${templateId}-${userId}-${timestamp}-${sanitizedFileName}`;

      const result = await cloudinary.uploader.upload(
        `data:${file.type};base64,${buffer.toString("base64")}`,
        {
          folder: "wedding_gallery",
          public_id: fileName,
          resource_type: isVideo ? "video" : "image",
        }
      );

      mediaDocs.push({
        userId: user._id,
        templateId,
        mediaPath: result.secure_url,
        mediaType: isVideo ? "video" : "image",
        ...(inviterUserId && { inviterUserId }), // Add inviterUserId if it exists
      });
    }

    const inserted = await MediaModel.insertMany(mediaDocs);

    return NextResponse.json({
      success: true,
      message: "Media uploaded successfully",
      media: inserted,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string; userId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId, userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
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

    // ✅ Fetch media for this user + template (privacy: only user's own media)
    const media = await MediaModel.find({ userId, templateId }).sort({
      createdAt: -1,
    });

    // Convert to plain objects with string IDs and include timestamps
    const mediaWithStringId = media.map((item) => ({
      _id: item._id.toString(),
      userId: item.userId.toString(),
      templateId: item.templateId,
      imagePath: item.mediaPath, // Keep as imagePath for backwards compatibility
      mediaPath: item.mediaPath,
      mediaType: item.mediaType,
      createdAt: item.createdAt,
    }));

    return NextResponse.json({ success: true, images: mediaWithStringId });
  } catch (error: any) {
    console.error("Fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
