import { writeFile, mkdir } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { connectMongoDB } from "../../../../../lib/mongodb";
import mongoose, { Schema, model, models } from "mongoose";
import User from "../../../../../models/User"; // ✅ import User model

const ImageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    imagePath: { type: String, required: true },
  },
  { timestamps: true }
);

const ImageModel = models.Image || model("Image", ImageSchema);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string; userId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId, userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
        { status: 400 }
      );
    }

    // ✅ Ensure user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const data = await request.formData();
    const files = data.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json(
        { success: false, message: "No files uploaded" },
        { status: 400 }
      );
    }

    // ✅ Ensure upload dir
    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];

    const imageDocs: any[] = [];

    for (const file of files) {
      if (!(file instanceof File)) continue;

      // ✅ Validate file
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: `Invalid file type: ${file.type}` },
          { status: 400 }
        );
      }
      if (file.size > maxSize) {
        return NextResponse.json(
          { success: false, message: `${file.name} exceeds 5MB limit` },
          { status: 400 }
        );
      }

      // ✅ Save file to /public/uploads
      const buffer = new Uint8Array(await file.arrayBuffer());
      const uniqueFileName = `${Date.now()}-${file.name}`;
      const filePath = `/uploads/${uniqueFileName}`;
      const fullPath = join(uploadDir, uniqueFileName);
      await writeFile(fullPath, buffer);

      imageDocs.push({
        userId: user._id,
        templateId,
        imagePath: filePath,
      });
    }

    // ✅ Save all docs in one go
    const insertedDocs = await ImageModel.insertMany(imageDocs);

    return NextResponse.json({
      success: true,
      message: "Images uploaded successfully",
      images: insertedDocs,
    });
  } catch (error: any) {
    console.error("Error uploading images:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string; userId: string }> }
) {
  try {
    await connectMongoDB();

    const { templateId, userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
        { status: 400 }
      );
    }

    // ✅ Ensure user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // ✅ Fetch images for this user + template
    const images = await ImageModel.find({ userId, templateId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({ success: true, images });
  } catch (error: any) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
