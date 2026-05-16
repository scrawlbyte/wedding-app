import { connectMongoDB } from '../../../lib/mongodb';
import { NextResponse } from "next/server";
import User from '../../../models/User';
import { getAuthUser } from '../../../lib/getAuthUser';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }
    await connectMongoDB();
    const user = await User.findById(authUser.id).select("_id firstName lastName email password profile createdAt");
      return NextResponse.json({ user });
  } catch (error) {
    console.log(error);
  }
}
