import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";

export async function POST(req: NextRequest) {
  try {
      // ✅ Authentication Check
      const session = await getServerSession(authOptions);
    
      if (!session) {
        return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
      }
    console.log("your session data",session);
     await connectMongoDB();

    const { email, oldPassword, newPassword } = await req.json();
    
    // ✅ User exists check
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // ✅ Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect old password" }, { status: 400 });
    }

    // ✅ Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // ✅ Update password in DB
    await User.findOneAndUpdate(
      { email },
      { password: hashedNewPassword },
      { new: true }
    );
     return NextResponse.json({ message: "Password changed successfully",success: true }, { status: 200 });

  } catch (error) {
    console.error("❌ Error changing password:", error);
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}
