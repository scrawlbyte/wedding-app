import { connectMongoDB } from '../../../lib/mongodb';
import { NextResponse } from "next/server";
import User from '../../../models/User';
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    // ✅ Correct way to parse request body in Next.js API routes
    const { firstName, lastName,email} = await req.json(); 
    
    // ✅ Hash the password

    // ✅ Connect to MongoDB
    await connectMongoDB();

    // ✅ Update the user by email
    const user = await User.findOneAndUpdate(
      { email }, 
      { firstName, lastName }, // Corrected hashed password
      { new: true } // Return updated document
    );

    // ✅ If user not found, return error
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    console.log("Updated user:", user);
    return NextResponse.json({ user });

  } catch (error) {
    console.error("Error in updateUser API:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
