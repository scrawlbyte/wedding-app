import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Invite from "../../../../models/Invite";

export async function GET(req: Request, context: { params: { inviteId: string } }) {
  await connectMongoDB(); // ✅ Ensure database is connected

  const { inviteId } =await context.params; // ✅ Correct way to get dynamic route params
  console.log("Checking inviteId:", inviteId);

  try {
    const invite = await Invite.findOne({ inviteId }); // ✅ Find invite by inviteId

    if (!invite) {
      return NextResponse.json({ success: false, error: "Invite not found!" }, { status: 404 });
    }

    return NextResponse.json({ success: true, invite }, { status: 200 });
  } catch (error) {
    console.error("Error fetching invite:", error);
    return NextResponse.json({ success: false, error: "Server error!" }, { status: 500 });
  }
}
