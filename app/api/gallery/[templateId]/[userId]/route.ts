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
    thumbnailPath: { type: String, required: false }, // Optimized thumbnail for fast loading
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
      "image/webp",
      "image/heic",
      "image/heif",
    ];
    const allowedVideoTypes = [
      "video/mp4",
      "video/mov",
      "video/webm",
      "video/avi",
      "video/quicktime",  // iOS MOV files
      "video/3gpp",       // Android 3GP
      "video/3gpp2",      // Android 3G2
      "video/x-m4v",      // M4V files
      "video/x-msvideo",  // AVI alternative MIME
      "video/mpeg",       // MPEG files
      "video/ogg",        // OGG video
      "video/x-matroska", // MKV files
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

      // Cloudinary upload options with optimization
      const uploadOptions: any = {
        folder: "wedding_gallery",
        public_id: fileName,
        resource_type: isVideo ? "video" : "image",
      };

      // Add image-specific optimizations
      if (isImage) {
        uploadOptions.transformation = [
          {
            width: 1920,           // Max width for full-size images
            height: 1920,          // Max height
            crop: "limit",         // Don't upscale, only downscale if needed
            quality: "auto:good",  // Auto quality optimization
            fetch_format: "auto",  // Auto format (WebP for supported browsers)
          }
        ];
        uploadOptions.eager = [
          // Generate a thumbnail for fast loading
          {
            width: 400,
            height: 400,
            crop: "fill",
            quality: "auto:low",
            fetch_format: "auto",
          }
        ];
        uploadOptions.eager_async = true; // Generate thumbnails asynchronously
      }

      // Add video-specific optimizations
      if (isVideo) {
        uploadOptions.eager = [
          // Generate a video thumbnail/poster
          {
            width: 400,
            height: 400,
            crop: "fill",
            resource_type: "video",
            format: "jpg",
          }
        ];
        uploadOptions.eager_async = true;
      }

      const result = await cloudinary.uploader.upload(
        `data:${file.type};base64,${buffer.toString("base64")}`,
        uploadOptions
      );

      // Store both the optimized URL and thumbnail URL
      const thumbnailUrl = isImage 
        ? result.secure_url.replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:low,f_auto/')
        : result.secure_url.replace('/upload/', '/upload/w_400,h_400,c_fill,so_0/').replace(/\.[^.]+$/, '.jpg');

      mediaDocs.push({
        userId: user._id,
        templateId,
        mediaPath: result.secure_url,
        thumbnailPath: thumbnailUrl,  // Add thumbnail URL for fast loading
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
