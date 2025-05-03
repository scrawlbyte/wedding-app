import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import {connectMongoDB} from "../../../lib/mongodb";
import Invite from "../../../models/Invite";
import User from "../../../models/User";
import VideoUpload from "../../../models/VideoUpload";
import cloudinary from "../../../lib/cloudinary";

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

    const email = session.user?.email;
    const data = await request.formData();
    const files = data.getAll("files");
    const inviteId = data.get("inviteId");
    const albumName = data.get("albumName");
    const userName = data.get("userName");

    if (!email || !inviteId || !albumName || !userName) {
      return NextResponse.json({ message: "Missing required fields", success: false }, { status: 400 });
    }

    const invite = await Invite.findOne({ inviteId }).select("inviterUserId");
    if (!invite) {
      return NextResponse.json({ message: "Invalid inviteId", success: false }, { status: 400 });
    }

    if (files.length === 0) {
      return NextResponse.json({ message: "No files uploaded", success: false }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });

    const maxSize = 100 * 1024 * 1024; // 100MB limit
    const allowedTypes = ["video/mp4", "video/webm", "video/ogg"];
    const uploadedVideos = [];

    for (const file of files) {
      if (file instanceof File) {
        if (!allowedTypes.includes(file.type)) {
          return NextResponse.json({ message: `Invalid video type: ${file.type}`, success: false }, { status: 400 });
        }

        if (file.size > maxSize) {
          return NextResponse.json({ message: `Video exceeds 100MB limit`, success: false }, { status: 400 });
        }

        const sanitizeFileName = (name: string) =>
          name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
        const sanitizedFileName = sanitizeFileName(file.name);
        const uniqueFileName = `${Date.now()}-${sanitizedFileName}`;
        const fullPath = join(uploadDir, uniqueFileName);

        const byteData = await file.arrayBuffer();
        const buffer = new Uint8Array(byteData);
        await writeFile(fullPath, buffer);

        const user = await User.findOne({ email }).select("_id");
        const fileURL = `/uploads/${uniqueFileName}`;

        // Save to DB first
        const videoDoc = await VideoUpload.create({
          inviterUserId: invite.inviterUserId,
          inviteId: invite._id,
          uploadedByUserId: user._id,
          fileName: uniqueFileName,
          fileURL,
          albumName,
          userName,
        });

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(fullPath, {
          folder: "uploaded_videos",
          resource_type: "video",
          public_id: uniqueFileName,
        });

        // Update document with Cloudinary URL
        videoDoc.cloudinaryUrl = result.secure_url;
        await videoDoc.save();

        uploadedVideos.push({
          fileURL,
          cloudinaryUrl: result.secure_url,
        });
      }
    }

    return NextResponse.json({
      message: "Videos uploaded successfully 🎬",
      success: true,
      uploadedVideos,
    });
  } catch (error) {
    console.error("❌ Video upload error:", error);
    return NextResponse.json(
      { message: `Internal Server Error`, success: false },
      { status: 500 }
    );
  }
}
