import { NextRequest, NextResponse } from "next/server";
import User from "../../../models/User";
import { connectMongoDB } from "../../../lib/mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import cloudinary from "../../../lib/cloudinary";

export async function PUT(request: NextRequest) {
  try {
      // ✅ Authentication Check
      const session = await getServerSession(authOptions);
    
      if (!session) {
        return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
      }
     await connectMongoDB();
    const data = await request.formData();
    // Extract email
    const email = data.get("email");
    const firstName = data.get("firstName");
    const lastName = data.get("lastName");

     if (!email) {
      return NextResponse.json({ message: "Email is required", success: false }, { status: 400 });
    }
    // Extract and process profileImage
    const file = data.get("file");
    let filePath = null;
    if (file && file instanceof File) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/gif"];
      
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json({ message: `Invalid file type: ${file.type}. Only JPG, PNG, and GIF allowed`, success: false }, { status: 400 });
      }
      if (file.size > maxSize) {
        return NextResponse.json({ message: `File size exceeds 5MB limit. Uploaded file size: ${(file.size / 1024 / 1024).toFixed(2)}MB`, success: false }, { status: 400 });
      }
      
      // Convert file to buffer for Cloudinary upload
      const byteData = await file.arrayBuffer();
      const buffer = Buffer.from(byteData);
      
      // Create unique filename for Cloudinary
      const timestamp = Date.now();
      const sanitizedName = `${firstName || "user"}-${lastName || "profile"}`.replace(/[^a-zA-Z0-9]/g, "-");
      const fileName = `profile-${sanitizedName}-${timestamp}`;
      
      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(
        `data:${file.type};base64,${buffer.toString("base64")}`,
        {
          folder: "user_profiles",
          public_id: fileName,
          resource_type: "image",
          quality: "auto",
          format: "jpg",
        }
      );
      
      filePath = result.secure_url;
    }
    // Update user document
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
  } catch (error:any) {
    console.error("Error updating profile details:", error);
    return NextResponse.json({ message: `Internal Server Error: ${error.message}`, success: false }, { status: 500 });
  }
}
