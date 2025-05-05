import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import { connectMongoDB } from "../../../lib/mongodb";

import VideoUpload from "../../../models/VideoUpload";

// GET 

export async function GET(request: NextRequest) {
    try {
      await connectMongoDB();
      const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

      const videos = await VideoUpload.find()
        .populate("uploadedByUserId", "email")
        .sort({ createdAt: -1 });
  
      return NextResponse.json({ success: true, videos });
    } catch (error) {
      console.error("❌ Failed to fetch videos:", error);
      return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
    }
  }