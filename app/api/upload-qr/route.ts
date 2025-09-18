import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import cloudinary from "../../../lib/cloudinary";

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const data = await request.formData();
    const qrImage = data.get("qrImage") as File;
    const brideName = data.get("brideName") as string;
    const groomName = data.get("groomName") as string;

    if (!qrImage) {
      return NextResponse.json(
        { message: "QR image is required", success: false },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedTypes.includes(qrImage.type)) {
      return NextResponse.json(
        { message: "Invalid file type. Only PNG, JPEG, and JPG allowed", success: false },
        { status: 400 }
      );
    }

    // Validate file size (max 2MB for QR codes)
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (qrImage.size > maxSize) {
      return NextResponse.json(
        { message: "File size exceeds 2MB limit", success: false },
        { status: 400 }
      );
    }

    // Create unique filename
    const timestamp = Date.now();
    const sanitizedName = `${brideName || "bride"}-${groomName || "groom"}`.replace(/[^a-zA-Z0-9]/g, "-");
    const fileName = `wedding-qr-${sanitizedName}-${timestamp}`;

    // Convert file to buffer
    const byteData = await qrImage.arrayBuffer();
    const buffer = Buffer.from(byteData);

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(
      `data:${qrImage.type};base64,${buffer.toString("base64")}`,
      {
        folder: "wedding_qr_codes",
        public_id: fileName,
        resource_type: "image",
        format: "png",
        quality: "auto",
      }
    );

    return NextResponse.json({
      message: "QR code uploaded successfully",
      success: true,
      qrImageUrl: result.secure_url,
      fileName: fileName,
    });
  } catch (error) {
    console.error("❌ QR upload error:", error);
    return NextResponse.json(
      { message: "Internal Server Error", success: false },
      { status: 500 }
    );
  }
}
