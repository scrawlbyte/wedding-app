import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";
import { localTemplates } from "../../../public/json/templates";
import VideoRender from "../../../models/VideoRenderer";

export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const { files, templateId, userId, ratio, musicUrl, musicTrimStart, musicTrimEnd, customTitle, customQuote, customQuoteAuthor } = await req.json();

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

    console.log("Received files:", JSON.stringify(files, null, 2));

    const domain = process.env.NEXT_PUBLIC_BASE_URL;
    const payload = JSON.parse(JSON.stringify(template.data));
    payload.timeline.tracks = [];
    payload.output = payload.output || {};
    payload.output.aspectRatio = ratio || "16:9";

    // Normalize files - support both old format (string URLs) and new format (objects)
    const normalizedFiles = files.map((f: any) => {
      if (typeof f === "string") {
        // Old format: just URL string
        return { mediaPath: f, mediaType: "image" };
      } else {
        // New format: object with mediaPath and mediaType
        return { 
          mediaPath: f.mediaPath || f.imagePath, 
          mediaType: f.mediaType || "image" 
        };
      }
    });

    console.log("Normalized files:", JSON.stringify(normalizedFiles, null, 2));

    // Add media clips
    const clips = normalizedFiles
      .filter((f: any) => f?.mediaPath) // ensure mediaPath exists
      .map((fileObj: any, index: number) => {
        const { mediaPath, mediaType } = fileObj;

        const templateClip = template.data.timeline.tracks.find((t: any) =>
          t.clips.some((clip: any) => clip.asset.type === mediaType)
        )?.clips[0] || {
          length: mediaType === "image" ? 3 : 5,
          transition: { in: "fade", out: "fade" },
          effect: "zoomIn",
        };

        return {
          asset: {
            type: mediaType,
            src: mediaPath.startsWith("http")
              ? mediaPath
              : `${domain}${mediaPath}`,
          },
          start: index * (templateClip.length || (mediaType === "image" ? 3 : 5)),
          length: templateClip.length || (mediaType === "image" ? 3 : 5),
          transition: templateClip.transition || { in: "fade", out: "fade" },
          effect: templateClip.effect || "zoomIn",
          fit: templateClip.fit || "cover",
          position: templateClip.position || "center",
          scale: templateClip.scale || 1,
        };
      });

    console.log("Generated clips:", clips.length);

    if (clips.length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid media files to process" },
        { status: 400 }
      );
    }

    payload.timeline.tracks.push({ clips });

    // Title track - handle both textOverlay (single title) and quote (title + author)
    const titleTrackTemplate = template.data.timeline.tracks.find((t: any) =>
      t.clips.some((clip: any) => clip.asset.type === "title")
    );

    if (titleTrackTemplate) {
      const clipTemplate = titleTrackTemplate.clips[0];
      
      // For textOverlay template, use customTitle if provided
      if (templateId === "textOverlay" && customTitle) {
        payload.timeline.tracks.push({
          clips: [
            {
              asset: {
                type: "title",
                text: customTitle,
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
      // For quote template, use customQuote and customQuoteAuthor
      else if (templateId === "quote" && customQuote) {
        const quoteClips: any[] = [];
        
        // Main quote text
        quoteClips.push({
          asset: {
            type: "title",
            text: customQuote,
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
        });

        // Author text - use custom if provided, otherwise use template default
        if (titleTrackTemplate.clips.length > 1) {
          const authorClipTemplate = titleTrackTemplate.clips[1];
          quoteClips.push({
            asset: {
              type: "title",
              text: customQuoteAuthor || authorClipTemplate.asset.text,
              style: authorClipTemplate.asset.style,
              size: authorClipTemplate.asset.size,
              color: authorClipTemplate.asset.color,
            },
            start: authorClipTemplate.start || 3,
            length: authorClipTemplate.length || 2,
            transition: authorClipTemplate.transition || { in: "fade", out: "fade" },
            position: authorClipTemplate.position || "bottomRight",
          });
        } else if (customQuoteAuthor) {
          // Fallback if no second clip template exists but custom author is provided
          quoteClips.push({
            asset: {
              type: "title",
              text: customQuoteAuthor,
              style: "minimal",
              size: "small",
              color: "#cccccc",
            },
            start: 3,
            length: 2,
            transition: { in: "fade", out: "fade" },
            position: "bottomRight",
          });
        }

        payload.timeline.tracks.push({
          clips: quoteClips,
        });
      }
      // Default: use template's hardcoded text
      else {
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
    }

    // Add background music if provided
    if (musicUrl) {
      const videoLength = files.length * 3; // Total video duration
      const trimDuration = musicTrimEnd && musicTrimStart !== undefined 
        ? musicTrimEnd - musicTrimStart 
        : null;
      
      const audioClip: any = {
        asset: {
          type: "audio",
          src: musicUrl,
          volume: 0.5, // 50% volume so it doesn't overpower
        },
        start: 0,
        length: trimDuration || videoLength,
      };

      // Add trim parameters if provided
      if (musicTrimStart !== undefined && musicTrimEnd) {
        audioClip.asset.trim = musicTrimStart; // Start position in the audio file
        audioClip.length = Math.min(trimDuration || videoLength, videoLength); // Don't exceed video length
      }

      payload.timeline.tracks.push({
        clips: [audioClip],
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
