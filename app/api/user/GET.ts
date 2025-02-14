import { connectMongoDB } from '../../../lib/mongodb';
import { NextResponse } from "next/server";
import User from '../../../models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/authOptions';

export async function GET(req:Request) {
  try {
    const session = await getServerSession(authOptions);
        if (!session) {
          return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }
    const email = session?.user?.email;
    console.log("get api is called");
    await connectMongoDB();
     const user = await User.findOne({ email }).select("_id firstName lastName email password profile createdAt");
     console.log("this is user object in get api",user);
     return NextResponse.json({ user });
  } catch (error) {
    console.log(error);
  }
}
