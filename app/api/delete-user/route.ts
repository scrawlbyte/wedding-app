import { connectMongoDB } from '../../../lib/mongodb';
import { NextRequest, NextResponse } from "next/server";
import User from '../../../models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/authOptions';

export async function DELETE(req: NextRequest) {
  try {
      // ✅ Authentication Check
      const session = await getServerSession(authOptions);
    
      if (!session) {
        return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
      }
    console.log("your session data",session);
    await connectMongoDB();
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    console.log("email is ",email);
    const deletedUser = await User.findOneAndDelete({ email });
    if (!deletedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
