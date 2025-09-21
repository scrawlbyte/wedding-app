import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import VideoRender from "../../../models/VideoRenderer";
import { localTemplates } from "../../../public/json/templates";

export async function GET(req: NextRequest) {
  try {
    await connectMongoDB();

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    let query = {};
    if (userId) {
      query = { userId };
    }

    const renders = await VideoRender.find(query).sort({ createdAt: -1 });

    const rendersWithTemplate = renders.map((render) => {
      const template = localTemplates.find((t) => t.id === render.templateId);
      return {
        ...render.toObject(),
        templateName: template?.name || "Unknown Template",
      };
    });

    return NextResponse.json({ success: true, data: rendersWithTemplate });
  } catch (err: any) {
    console.error("Get Video Renders error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error fetching renders" },
      { status: 500 }
    );
  }
}
