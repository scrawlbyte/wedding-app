 import { connectMongoDB } from '../../../lib/mongodb';
import User from '../../../models/User';
import fs from 'fs';
import path from 'path';
import { IncomingForm, Fields, Files, File } from 'formidable';
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";


export async function PUT(req: NextRequest) {
  try {
    // Parse form data using the utility function

    const data = await req.formData();
 // Single file ke liye
  console.log("data of reqest",data);
const singleFile = data.get("file");

if (singleFile && singleFile instanceof File) {
  // Ab tumhare paas ek single file object hai
  console.log(singleFile);
} else {
  console.log("No file found or the file is not valid");
}
const uploadDir = join(process.cwd(), "public", "uploads");
await mkdir(uploadDir, { recursive: true });



    let imagePath: string | null = null;

    // Handle file upload
    if (singleFile) {
      const uploadedFile = singleFile;
      const ext = path.extname(uploadedFile.originalFilename as string).toLowerCase();

      // Validate file extension
      if (!['.jpg', '.jpeg', '.png'].includes(ext)) {
        return NextResponse.json({ error: 'Only JPG, JPEG, and PNG files are allowed' }, { status: 400 });
      }

      const fileName = `${emailString.replace(/[@.]/g, '_')}_${Date.now()}${ext}`;
      const newFilePath = path.join('public/uploads', fileName);

      // Move the uploaded file to the desired location
      fs.renameSync(uploadedFile.filepath, newFilePath);
      imagePath = `/uploads/${fileName}`;
    }

    // Connect to MongoDB
    await connectMongoDB();

    // Update user in the database
    // const user = await User.findOneAndUpdate(
    //   { email: emailString },
    //   { firstName, lastName, profilePic: imagePath },
    //   { new: true }
    // );

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Return success response
    return NextResponse.json({ success: true, user }, { status: 200 });
  } catch (error) {
    console.error('❌ Error in updateUser API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
