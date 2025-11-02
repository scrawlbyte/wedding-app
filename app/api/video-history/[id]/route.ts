import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import VideoRender from "../../../../models/VideoRenderer";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Render ID is required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const deleted = await VideoRender.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "VideoRender not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "VideoRender deleted successfully",
    });
  } catch (err: any) {
    console.error("Delete VideoRender error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error deleting render" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Render ID is required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const body = await req.json();
    const { videoUrl, status } = body;

    // Update by renderId (Shotstack ID), not MongoDB _id
    const updated = await VideoRender.findOneAndUpdate(
      { renderId: id },
      { 
        ...(videoUrl && { videoUrl }),
        ...(status && { status }),
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "VideoRender not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "VideoRender updated successfully",
      data: updated,
    });
  } catch (err: any) {
    console.error("Update VideoRender error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error updating render" },
      { status: 500 }
    );
  }
}
