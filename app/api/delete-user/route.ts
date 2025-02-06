import { connectMongoDB } from '../../../lib/mongodb';
import { NextRequest, NextResponse } from "next/server";
import User from '../../../models/User';

export async function DELETE(req: NextRequest) {
  try {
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
