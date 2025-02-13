import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Upload from "../../../models/Upload";
import Invite from "../../../models/Invite";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import User from "../../../models/User";

export async function GET(request: NextRequest) {
  try {
    await connectMongoDB();
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    // ✅ Get logged-in user's ID
    const email = session.user?.email;
    const user = await User.findOne({ email }).select("_id");
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }
    // ✅ Fetch all albums where user has uploaded at least one file
    const userUploads = await Upload.find({ uploadedByUserId: user._id }).select("inviteId fileURL");

    const imagePath =  [...new Set(userUploads.map(upload => upload.fileURL.toString()))];
    // ✅ Extract unique inviteIds (albums)
    const albumIds = [...new Set(userUploads.map(upload => upload.inviteId.toString()))];

    // ✅ Fetch album details
    const albums = await Invite.find({ _id: { $in: albumIds } }).select("_id albumName inviteLink");

    return NextResponse.json({ success: true, albums,imagePath });
  } catch (error) {
    console.error("Error fetching user albums:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
