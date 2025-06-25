import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import { connectMongoDB } from "../../../lib/mongodb";
import Invite from "../../../models/Invite";
import User from "../../../models/User";
import VideoUpload from "../../../models/VideoUpload";

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

    const email = session.user.email;
    const { file: videoUrl, inviteId } = await request.json();

    console.log("videoUrl:", videoUrl);
    console.log("inviteId:", inviteId);
    
    if (!videoUrl || !inviteId) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const allowedExtensions = [".mp4", ".webm", ".ogg"];
    const isValidExtension = allowedExtensions.some(ext => videoUrl.toLowerCase().endsWith(ext));
    if (!isValidExtension) {
      return NextResponse.json({
        success: false,
        message: "Invalid video URL: must end with .mp4, .webm, or .ogg",
      }, { status: 400 });
    }

    const invite = await Invite.findOne({ inviteId }).select("inviterUserId");
    if (!invite) {
      return NextResponse.json({ success: false, message: "Invalid inviteId" }, { status: 400 });
    }

    const user = await User.findOne({ email }).select("_id");

    const urlParts = videoUrl.split("/");
    const fileName = urlParts[urlParts.length - 1] || `video-${Date.now()}`;

    await VideoUpload.create({
      inviterUserId: invite.inviterUserId,
      inviteId: invite._id,
      uploadedByUserId: user._id,
      fileName,
      fileURL: videoUrl,
    });

    return NextResponse.json({ success: true, message: "Video URL saved successfully 🎉" });
  } catch (error) {
    console.error("❌ Upload error:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}




