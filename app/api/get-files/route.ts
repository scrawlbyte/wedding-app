import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import { connectMongoDB } from "../../../lib/mongodb";
import Upload from "../../../models/Upload";
import User from "../../../models/User";

// Function to remove spaces and special characters from filenames
const renameFile = (name: string) =>
  name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");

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

    const files = await Upload.find({ uploadedByUserId: user._id });

    // // Rename the file URLs before returning them
    // const renamedFiles = files.map((file) => ({
    //   ...file.toObject(),
    //   fileURL: renameFile(file.fileURL),
    // }));
    
    // console.log(files, "filessssssss")

    return NextResponse.json({ success: true, files });
  } catch (err) {
    console.error("Error fetching uploaded files:", err);
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}


