import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Invite from "../../../models/Invite";
import Upload from "../../../models/Upload";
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

    const email = session.user?.email;
    const user = await User.findOne({ email }).select("_id");
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Fetch albums created by the logged-in user
    const albums = await Invite.find({ inviterUserId: user._id }).lean();

    if (!albums.length) {
      return NextResponse.json({ success: false, message: "No albums found" }, { status: 404 });
    }

    // Fetch all uploads related to these albums
    const inviteIds = albums.map((album) => album._id);
    const uploads = await Upload.find({ inviteId: { $in: inviteIds } }).select("fileURL fileName inviteId").lean();

    // Map albums with related photos
    const formattedAlbums = albums.map((album:any) => ({
      _id: album._id,
      albumName: album.albumName,
      photos: uploads
        .filter((photo) => photo.inviteId.toString() === album._id.toHexString())
        .map((photo) => ({
          _id: photo._id,
          fileName: photo.fileName,
          fileURL: photo.fileURL,
        })),
    }));

    return NextResponse.json({ success: true, albums: formattedAlbums });
  } catch (error) {
    console.error("Error fetching albums:", error);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}
