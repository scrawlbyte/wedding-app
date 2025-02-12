import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Invite from "../../../../models/Invite";
import User from "../../../../models/User";

export async function GET(req: NextRequest, context:any) {
  await connectMongoDB();  
  const  inviteId  = context.params.inviteId;  
    console.log("Checking inviteId:", inviteId);

  try {
    const invite = await Invite.findOne({ inviteId }); // ✅ Find invite by inviteId
    const user = await User.findOne({ _id: invite.inviterUserId }).select("firstName lastName");
    if (!invite) {
      return NextResponse.json({ success: false, error: "Invite not found!" }, { status: 404 });
    }
    
    console.log("this is user ",user);
    return NextResponse.json({ success: true, invite,firstName:user.firstName,lastName:user.lastName }, { status: 200 });
  } catch (error) {
    console.error("Error fetching invite:", error);
    return NextResponse.json({ success: false, error: "Server error!" }, { status: 500 });
  }
}
