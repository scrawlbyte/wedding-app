import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";
import { localTemplates } from "../../../public/json/templates";
import VideoRender from "../../../models/VideoRenderer";

export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const { files, templateId, userId, ratio, musicUrl } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "UserId is required" },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    if (!templateId) {
      return NextResponse.json(
        { success: false, message: "TemplateId is required" },
        { status: 400 }
      );
    }

    const template = localTemplates.find((t) => t.id === templateId);
    if (!template) {
      return NextResponse.json(
        { success: false, message: "Template not found" },
        { status: 404 }
      );
    }

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { success: false, message: "No files provided" },
        { status: 400 }
      );
    }

    const domain = process.env.NEXT_PUBLIC_BASE_URL;
    const payload = JSON.parse(JSON.stringify(template.data));
    payload.timeline.tracks = [];

    payload.output = payload.output || {};
    payload.output.aspectRatio = ratio || "16:9";

    payload.timeline.tracks.push({
      clips: files.map((file: string, index: number) => {
        const templateClip = template.data.timeline.tracks.find((t: any) =>
          t.clips.some((clip: any) => clip.asset.type === "image")
        )?.clips[0] || {
          length: 3,
          transition: { in: "fade", out: "fade" },
          effect: "zoomIn",
        };

        return {
          asset: {
            type: "image",
            src: file.startsWith("http") ? file : `${domain}${file}`,
          },
          start: index * (templateClip.length || 3),
          length: templateClip.length || 3,
          transition: templateClip.transition || { in: "fade", out: "fade" },
          effect: templateClip.effect || "zoomIn",
          fit: templateClip.fit || "cover",
          position: templateClip.position || "center",
          scale: templateClip.scale || 1,
        };
      }),
    });

    const titleTrackTemplate = template.data.timeline.tracks.find((t: any) =>
      t.clips.some((clip: any) => clip.asset.type === "title")
    );

    if (titleTrackTemplate) {
      const clipTemplate = titleTrackTemplate.clips[0];
      payload.timeline.tracks.push({
        clips: [
          {
            asset: {
              type: "title",
              text: clipTemplate.asset.text,
              style: clipTemplate.asset.style,
              size: clipTemplate.asset.size,
              color: clipTemplate.asset.color,
            },
            start: 0,
            length: files.length * (clipTemplate.length || 3),
            transition: clipTemplate.transition || { in: "fade", out: "fade" },
            position: clipTemplate.position || "center",
            effect: clipTemplate.effect || "zoomIn",
            scale: clipTemplate.scale || 1,
          },
        ],
      });
    }

    // Add background music if provided
    if (musicUrl) {
      const videoLength = files.length * 3; // Total video duration
      payload.timeline.tracks.push({
        clips: [
          {
            asset: {
              type: "audio",
              src: musicUrl,
              volume: 0.5, // 50% volume so it doesn't overpower
            },
            start: 0,
            length: videoLength,
          },
        ],
      });
    }

    const shotstackRes = await fetch(
      `${process.env.SHOTSTACK_API_URL}/render`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.SHOTSTACK_API_KEY || "",
        },
        body: JSON.stringify(payload),
      }
    );

    const shotstackData = await shotstackRes.json();

    if (shotstackData?.response?.id) {
      await VideoRender.create({
        userId,
        templateId,
        renderId: shotstackData.response.id,
        ratio: ratio || "16:9",
      });
    }

    return NextResponse.json({ success: true, data: shotstackData });
  } catch (err: any) {
    console.error("Shotstack render error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error rendering video" },
      { status: 500 }
    );
  }
}
