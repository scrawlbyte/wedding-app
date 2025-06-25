import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import { videoTemplates } from "./video-templates/templates";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const { files, templateId } = await req.json();

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ success: false, message: "No files provided" }, { status: 400 });
    }

    const template = videoTemplates.find((t) => t.id === templateId);

    if (!template) {
      return NextResponse.json({ success: false, message: "Invalid template" }, { status: 400 });
    }

    const assetClips = files.map((fileUrl: string, i: number) => ({
      asset: {
        type: "image",
        src: fileUrl,
      },
      start: i * 2,
      length: 2,
      ...(template?.transition && { transition: template.transition }),
      ...(template?.transform && { transform: template.transform }),
      ...(template?.filter && { filter: template.filter }),
    }));
    

    const payload = {
      timeline: {
        background: "#000000",
        tracks: [{ clips: assetClips }],
      },
      output: {
        format: "mp4",
        resolution: "sd",
      },
    };

    const shotstackRes = await fetch(`${process.env.SHOTSTACK_API_URL}/render`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.SHOTSTACK_API_KEY || "",
      },
      body: JSON.stringify(payload),
    });

    const shotstackData = await shotstackRes.json();
    return NextResponse.json({ success: true, data: shotstackData });
  } catch (err) {
    console.error("Shotstack render error:", err);
    return NextResponse.json({ success: false, message: "Error rendering video" }, { status: 500 });
  }
}

