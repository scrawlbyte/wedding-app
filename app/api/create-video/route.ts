import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";
import Marriage from "../../../models/Marriage";
import { localTemplates } from "../../../public/json/templates";
import VideoRender from "../../../models/VideoRenderer";
import {
  buildCinematicTimeline,
  type NormalizedMediaFile,
} from "../../../lib/shotstackCinematicRecipes";

export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const {
      files,
      templateId,
      userId,
      ratio,
      animation,
      musicUrl,
      musicTrimStart,
      musicTrimEnd,
    } = await req.json();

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

    const marriage = await Marriage.findOne({ userId: user._id });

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
    const normalizedFiles: NormalizedMediaFile[] = files.map((f: any) => {
      if (typeof f === "string") {
        return { mediaPath: f, mediaType: "image" };
      }
      return {
        mediaPath: f.mediaPath || f.imagePath,
        mediaType: f.mediaType || "image",
      };
    });

    const { payload, recipe, mediaClipCount } = buildCinematicTimeline({
      templateId,
      files: normalizedFiles,
      ratio,
      animation,
      musicUrl,
      musicTrimStart,
      musicTrimEnd,
      marriage: marriage
        ? {
            brideName: marriage.brideName,
            groomName: marriage.groomName,
            date: marriage.date,
            place: marriage.place,
            weddingImageUrl: marriage.weddingImageUrl,
          }
        : null,
      domain,
      basePayload: template.data,
    });

    if (mediaClipCount === 0) {
      return NextResponse.json(
        { success: false, message: "No valid media files to process" },
        { status: 400 }
      );
    }

    console.log("Cinematic render", {
      templateId,
      recipe: recipe.id,
      resolution: recipe.resolution,
      mediaClipCount,
      background: recipe.background,
    });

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
