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
    const { videoUrl, status, isFavorite } = body;

    // Update by renderId (Shotstack ID), not MongoDB _id
    const updated = await VideoRender.findOneAndUpdate(
      { renderId: id },
      { 
        ...(videoUrl && { videoUrl }),
        ...(status && { status }),
        ...(isFavorite !== undefined && { isFavorite }),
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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Video ID is required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    // Toggle favorite status
    const video = await VideoRender.findById(id);
    if (!video) {
      return NextResponse.json(
        { success: false, message: "Video not found" },
        { status: 404 }
      );
    }

    video.isFavorite = !video.isFavorite;
    await video.save();

    return NextResponse.json({
      success: true,
      message: video.isFavorite ? "Video als Favorit markiert" : "Favorit entfernt",
      data: { isFavorite: video.isFavorite },
    });
  } catch (err: any) {
    console.error("Toggle favorite error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error toggling favorite" },
      { status: 500 }
    );
  }
}
