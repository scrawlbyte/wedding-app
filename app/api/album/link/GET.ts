import { NextResponse, NextRequest } from "next/server";
import crypto from "crypto";
import { connectMongoDB } from "../../../../lib/mongodb";
import Invite from "../../../../models/Invite";
import User from "../../../../models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/authOptions";

export async function GET(req: NextRequest) {
  await connectMongoDB();

  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Not authenticated" },
      { status: 401 }
    );
  }

  const email = session?.user?.email;
  const user = await User.findOne({ email }).select("_id");
  if (!user) {
    return NextResponse.json(
      { success: false, error: "User not found" },
      { status: 404 }
    );
  }

  const invites = await Invite.find({ inviterUserId: user._id });
  const fullInvites = invites.map((invite) => ({
    ...invite.toObject(),
    inviteLink: `${
      process.env.NODE_ENV === "production"
        ? process.env.NEXTAUTH_URL
        : process.env.NEXTAUTH_URL_LOCAL
    }${invite.inviteLink}`,
  }));

  return NextResponse.json({ success: true, albums: fullInvites });
}
