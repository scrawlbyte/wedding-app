import { writeFile, mkdir } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import User from "../../../models/User";
import {connectMongoDB }from "../../../lib/mongodb";
export  async function PUT(request: NextRequest) {
  try {
    await connectMongoDB();
    const data = await request.formData();
    // Extract email
    const email = data.get("email");
    const firstName = data.get("firstName");
    const lastName = data.get("lastName");

    console.log(email,firstName,lastName)
    if (!email) {
      return NextResponse.json({ message: "Email is required", success: false }, { status: 400 });
    }
    // Extract and process profileImage
    const file = data.get("file");
    let filePath = null;
    if (file && file instanceof File) {
      const uploadDir = join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      const byteData = await file.arrayBuffer();
      const buffer = new Uint8Array(byteData); 
      const uniqueFileName = `${Date.now()}-${file.name}`;
      filePath = `/public/uploads/${uniqueFileName}`;
      const fullPath = join(uploadDir, uniqueFileName);
      await writeFile(fullPath, buffer);
    }
    // // Update user document
    const updatedUser = await User.findOneAndUpdate(
      { email }, 
      { 
        firstName, 
        lastName, 
        ...(filePath && { profile: filePath }) 
      }, 
      { new: true, runValidators: true }
    );
    
    return NextResponse.json({
      message: "Profile details updated successfully",
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile details:", error);
    return NextResponse.json({ message: "Internal Server Error", success: false }, { status: 500 });
  }
}