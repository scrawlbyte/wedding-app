import { writeFile, mkdir } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import User from "../../../models/User";
import { connectMongoDB } from "../../../lib/mongodb";

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const data = await request.formData();
    
    // Extract email
    const email = data.get("email");
    if (!email) {
      return NextResponse.json({ message: "Email is required", success: false }, { status: 400 });
    }

    // Extract and process multiple images
    const files = data.getAll("file"); // Get all files from the form
    const uploadedFilePaths = [];

    console.log("files", files)

    if (files.length === 0) {
      return NextResponse.json({ message: "No files uploaded", success: false }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];

    for (const file of files) {
      if (file instanceof File) {
        if (!allowedTypes.includes(file.type)) {
          return NextResponse.json(
            { message: `Invalid file type: ${file.type}. Only JPG, PNG, and GIF allowed`, success: false },
            { status: 400 }
          );
        }
        if (file.size > maxSize) {
          return NextResponse.json(
            { message: `File size exceeds 5MB limit: ${(file.size / 1024 / 1024).toFixed(2)}MB`, success: false },
            { status: 400 }
          );
        }

        // Generate unique filename and save
        const uniqueFileName = `${Date.now()}-${file.name}`;
        const filePath = `/uploads/${uniqueFileName}`;
        const fullPath = join(uploadDir, uniqueFileName);
        
        const byteData = await file.arrayBuffer();
        const buffer = new Uint8Array(byteData);
        await writeFile(fullPath, buffer);

        uploadedFilePaths.push(filePath);
      }
    }

    // Update user document with multiple image URLs
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { $push: { imageUrls: { $each: uploadedFilePaths } } }, // Append new images to array
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      message: "Profile details updated successfully",
      success: true,
      user: updatedUser,
      uploadedFiles: uploadedFilePaths,
    });
  } catch (error) {
    console.error("Error updating profile details:", error);
    return NextResponse.json({ message: `Internal Server Error`, success: false }, { status: 500 });
  }
}



// import { writeFile, mkdir } from "fs/promises";
// import { NextRequest, NextResponse } from "next/server";
// import { join } from "path";
// import User from "../../../models/User";
// import {connectMongoDB }from "../../../lib/mongodb";

// export async function POST(request: NextRequest) {
//   try {
//     await connectMongoDB();
//     const data = await request.formData();
//     // Extract email
//     const email = data.get("email");

//     console.log("emaill===>>",email);
//     if (!email) {
//       return NextResponse.json({ message: "Email is required", success: false }, { status: 400 });
//     }
//     // Extract and process profileImage
//     const file = data.get("file");
//     let filePath = null;
//     if (file && file instanceof File) {
//       const maxSize = 5 * 1024 * 1024; // 5MB
//       const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
      
//       if (!allowedTypes.includes(file.type)) {
//         return NextResponse.json({ message: `Invalid file type: ${file.type}. Only JPG, PNG, and GIF allowed`, success: false }, { status: 400 });
//       }
//       if (file.size > maxSize) {
//         return NextResponse.json({ message: `File size exceeds 5MB limit. Uploaded file size: ${(file.size / 1024 / 1024).toFixed(2)}MB`, success: false }, { status: 400 });
//       }
      
//       const uploadDir = join(process.cwd(), "public", "uploads");
//       await mkdir(uploadDir, { recursive: true });
//       const byteData = await file.arrayBuffer();
//       const buffer = new Uint8Array(byteData);
//       const uniqueFileName = `${Date.now()}-${file.name}`;
//       filePath = `/uploads/${uniqueFileName}`;
//       const fullPath = join(uploadDir, uniqueFileName);
//       await writeFile(fullPath, buffer);
//     }
//     // Update user document
//     const updatedUser = await User.findOneAndUpdate(
//       { email },
//       {
//         ...(filePath && { imageUrl: filePath })
//       },
//       { new: true, runValidators: true }
//     );

//     return NextResponse.json({
//       message: "Profile details updated successfully",
//       success: true,
//       user: updatedUser,
//     });
//   } catch (error:any) {
//     console.error("Error updating profile details:", error);
//     return NextResponse.json({ message: `Internal Server Error: ${error.message}`, success: false }, { status: 500 });
//   }
// }
