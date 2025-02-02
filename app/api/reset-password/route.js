import { NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/user";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    await connectMongoDB();
    const { email, password } = await req.json();
    // console.log("///->>>>>>>>>>////", email, password);

    const user = await User.findOne({ email }); 

    if (!user) {
      return NextResponse.json({ error: "Email not found" }, { status: 404 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password in database
    await User.findOneAndUpdate(
      { email }, 
      { password: hashedPassword }, 
      { new: true } // Return updated document
    );

    return NextResponse.json({ message: "Password updated successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error updating password:", error);
    return NextResponse.json({ error: "Failed to update password" }, { status: 500 });
  }
}
