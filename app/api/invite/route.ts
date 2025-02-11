import { NextResponse, NextRequest } from "next/server";
import crypto from "crypto";
import { connectMongoDB } from "../../../lib/mongodb";
import Invite from "../../../models/Invite";
import User from "../../../models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions"; // ✅ Authentication settings import

export async function POST(req: NextRequest) {
  await connectMongoDB();

  // ✅ Authentication Check
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
  }

  const email = session?.user?.email;
  const { albumName } = await req.json(); // ✅ Extract album name

  if (!albumName) {
    return NextResponse.json({ success: false, error: "Album name is required" }, { status: 400 });
  }

  // ✅ Find user in DB
  const user = await User.findOne({ email }).select("_id");
  if (!user) {
    return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
  }

   let existingInvite = await Invite.findOne({ inviterUserId: user._id.toHexString(), albumName });

  if (existingInvite) {
    return NextResponse.json({
      success: true,
      inviteLink: `/invite/${existingInvite.inviteId}`, // Return existing link
    });
  }

  // ✅ Generate unique invite ID & link
  const inviteId = crypto.randomBytes(6).toString("hex");
  const inviteLink = `/invite/${inviteId}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days expiry

  // ✅ Save new invite with album name
  const newInvite = new Invite({
    inviteId,
    inviteLink,
    inviterUserId: user._id.toHexString(),
    albumName,
    expiresAt,
  });

  await newInvite.save();

  return NextResponse.json({ success: true, inviteLink });
}
