import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import VideoRender from "../../../models/VideoRenderer";

export async function POST(req: Request) {
  try {
    const { renderId } = await req.json();

    if (!renderId) {
      return NextResponse.json(
        { success: false, message: "renderId is required" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `${process.env.SHOTSTACK_API_URL}/render/${renderId}`,
      {
        method: "GET",
        headers: { "x-api-key": process.env.SHOTSTACK_API_KEY || "" },
      }
    );

    const data = await res.json();

    await connectMongoDB();

    const status = data?.response?.status || "error";
    const url = data?.response?.url || "";

    await VideoRender.findOneAndUpdate(
      { renderId },
      {
        status,
        videoUrl: url,
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      status,
      url,
    });
  } catch (err: any) {
    console.error("Shotstack status error:", err);
    return NextResponse.json(
      { success: false, status: "error", url: null, message: err.message },
      { status: 500 }
    );
  }
}
