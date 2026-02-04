import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";
import Marriage from "../../../models/Marriage";
import { localTemplates } from "../../../public/json/templates";
import VideoRender from "../../../models/VideoRenderer";

// Available transitions for random selection
// Note: "blur" is not a valid Shotstack transition, using "reveal" instead for similar effect
// Added more transition options for variety
const availableTransitions = [
  { transition: { in: "fade", out: "fade" }, effect: "zoomIn" },
  { transition: { in: "slideLeft", out: "slideRight" }, effect: "slideRight" },
  { transition: { in: "reveal", out: "reveal" }, effect: "zoomIn" },
  { transition: { in: "zoom", out: "zoom" }, effect: "zoomIn" },
  { transition: { in: "wipeLeft", out: "wipeRight" }, effect: "zoomIn" },
  { transition: { in: "carouselLeft", out: "carouselRight" }, effect: "slideRight" },
];

// Helper function to get transition based on animation type
function getTransition(animation: string): { in: string; out: string } | undefined {
  switch (animation) {
    case "fade":
      return { in: "fade", out: "fade" };
    case "slide":
      return { in: "slideLeft", out: "slideRight" };
    case "blur":
      // Shotstack doesn't support "blur", using "reveal" for similar visual effect
      return { in: "reveal", out: "reveal" };
    case "none":
      return undefined;
    case "random":
      // For random, we'll handle it per clip
      return undefined;
    default:
      return { in: "fade", out: "fade" };
  }
}

// Helper function to get effect based on animation type
function getEffect(animation: string): string | undefined {
  switch (animation) {
    case "fade":
      return "zoomIn";
    case "slide":
      return "slideRight";
    case "blur":
      return "zoomIn";
    case "none":
      return undefined;
    case "random":
      // For random, we'll handle it per clip
      return undefined;
    default:
      return "zoomIn";
  }
}

// Helper function to get random transition and effect
// Uses a better distribution algorithm to ensure all transitions are used evenly
let transitionIndex = 0;
function getRandomTransition(): { transition: { in: string; out: string } | undefined; effect: string | undefined } {
  // Use a combination of cycling and random for better distribution
  // This ensures all transitions are used, not just random selection
  const useCycle = Math.random() < 0.5; // 50% chance to cycle through transitions
  
  if (useCycle) {
    // Cycle through transitions to ensure even distribution
    const selected = availableTransitions[transitionIndex % availableTransitions.length];
    transitionIndex++;
    return selected;
  } else {
    // Random selection for variety
    const randomIndex = Math.floor(Math.random() * availableTransitions.length);
    return availableTransitions[randomIndex];
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const { files, templateId, userId, ratio, animation, musicUrl, musicTrimStart, musicTrimEnd, customTitle, customQuote, customQuoteAuthor } = await req.json();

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

    // Fetch marriage info for wedding image
    const marriage = await Marriage.findOne({ userId: user._id });
    const weddingImageUrl = marriage?.weddingImageUrl || null;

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
    console.log("Animation type:", animation);
    console.log("Wedding image URL:", weddingImageUrl);

    const domain = process.env.NEXT_PUBLIC_BASE_URL;
    const payload = JSON.parse(JSON.stringify(template.data));
    payload.timeline.tracks = [];
    payload.output = payload.output || {};
    payload.output.aspectRatio = ratio || "16:9";
    
    // Remove watermark for paid accounts
    payload.output.watermark = false;
    
    // Set background to white so marriage info image is visible on white background
    payload.timeline.background = "#ffffff";
    
    // Get transition and effect based on animation selection
    // For "random", we'll select per clip, so we don't set a global one here
    const isRandom = animation === "random";
    // Reset transition index for each new video to ensure proper cycling
    if (isRandom) {
      transitionIndex = 0;
    }
    const selectedTransition = isRandom ? undefined : getTransition(animation || "fade");
    const selectedEffect = isRandom ? undefined : getEffect(animation || "fade");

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

    // Calculate clip durations
    const introOutroDuration = 4; // Duration for intro/outro wedding image
    const clipDuration = 3; // Duration for each media clip
    const videoDuration = 5; // Duration for video clips

    // Build all clips array
    const allClips: any[] = [];
    let currentStart = 0;

    // Add intro clip with wedding image if available
    if (weddingImageUrl) {
      const introClip: any = {
        asset: {
          type: "image",
          src: weddingImageUrl,
        },
        start: currentStart,
        length: introOutroDuration,
        fit: "contain",
        position: "center",
        scale: 1,
      };
      
      // For random, select a random transition for this clip
      if (isRandom) {
        const random = getRandomTransition();
        if (random.transition) {
          introClip.transition = random.transition;
        }
        if (random.effect) {
          introClip.effect = random.effect;
        }
      } else {
        if (selectedTransition) {
          introClip.transition = selectedTransition;
        }
        if (selectedEffect) {
          introClip.effect = selectedEffect;
        }
      }
      
      allClips.push(introClip);
      currentStart += introOutroDuration;
    }

    // Add media clips
    const mediaClips = normalizedFiles
      .filter((f: any) => f?.mediaPath) // ensure mediaPath exists
      .map((fileObj: any) => {
        const { mediaPath, mediaType } = fileObj;
        const duration = mediaType === "video" ? videoDuration : clipDuration;

        const clip: any = {
          asset: {
            type: mediaType,
            src: mediaPath.startsWith("http")
              ? mediaPath
              : `${domain}${mediaPath}`,
          },
          start: currentStart,
          length: duration,
          fit: "cover",
          position: "center",
          scale: 1,
        };
        
        // For random, select a random transition for each clip
        if (isRandom) {
          const random = getRandomTransition();
          if (random.transition) {
            clip.transition = random.transition;
          }
          if (random.effect) {
            clip.effect = random.effect;
          }
        } else {
          if (selectedTransition) {
            clip.transition = selectedTransition;
          }
          if (selectedEffect) {
            clip.effect = selectedEffect;
          }
        }

        currentStart += duration;
        return clip;
      });

    allClips.push(...mediaClips);

    // Add outro clip with wedding image if available
    if (weddingImageUrl) {
      const outroClip: any = {
        asset: {
          type: "image",
          src: weddingImageUrl,
        },
        start: currentStart,
        length: introOutroDuration,
        fit: "contain",
        position: "center",
        scale: 1,
      };
      
      // For random, select a random transition for this clip
      if (isRandom) {
        const random = getRandomTransition();
        if (random.transition) {
          outroClip.transition = random.transition;
        }
        if (random.effect) {
          outroClip.effect = random.effect;
        }
      } else {
        if (selectedTransition) {
          outroClip.transition = selectedTransition;
        }
        if (selectedEffect) {
          outroClip.effect = selectedEffect;
        }
      }
      
      allClips.push(outroClip);
      currentStart += introOutroDuration;
    }

    console.log("Generated clips:", allClips.length);

    if (allClips.length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid media files to process" },
        { status: 400 }
      );
    }

    payload.timeline.tracks.push({ clips: allClips });
    
    // Store total video duration for audio calculations
    const totalVideoDuration = currentStart;

    // Title track - handle both textOverlay (single title) and quote (title + author)
    // Note: Title tracks are currently disabled as we removed the title feature from templates
    const titleTrackTemplate = template.data.timeline.tracks.find((t: any) =>
      t.clips.some((clip: any) => clip.asset.type === "title")
    );

    if (titleTrackTemplate) {
      const clipTemplate = titleTrackTemplate.clips[0];
      
      // For quote template, use customQuote and customQuoteAuthor
      if (templateId === "quote" && customQuote) {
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
          length: totalVideoDuration,
          transition: isRandom ? getRandomTransition().transition || { in: "fade", out: "fade" } : (selectedTransition || { in: "fade", out: "fade" }),
          position: clipTemplate.position || "center",
          effect: isRandom ? getRandomTransition().effect || "zoomIn" : (selectedEffect || "zoomIn"),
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
            transition: { in: "fade", out: "fade" },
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
    }

    // Add background music if provided
    if (musicUrl) {
      const audioClips: any[] = [];
      
      // Check if user selected a specific trim range
      const hasTrimRange = musicTrimStart !== undefined && musicTrimEnd !== undefined && musicTrimEnd > musicTrimStart;
      const trimDuration = hasTrimRange ? (musicTrimEnd - musicTrimStart) : null;
      
      if (hasTrimRange && trimDuration) {
        // User selected a specific portion - loop it to fill the entire video
        let currentStart = 0;
        
        while (currentStart < totalVideoDuration) {
          const remainingDuration = totalVideoDuration - currentStart;
          const clipLength = Math.min(trimDuration, remainingDuration);
          
          audioClips.push({
            asset: {
              type: "audio",
              src: musicUrl,
              volume: 0.5,
              trim: musicTrimStart, // Start from user's selected point in audio
            },
            start: currentStart,
            length: clipLength,
          });
          
          currentStart += trimDuration;
        }
      } else {
        // No trim range - play music from start (or trim start) for entire video
        const audioClip: any = {
          asset: {
            type: "audio",
            src: musicUrl,
            volume: 0.5,
          },
          start: 0,
          length: totalVideoDuration,
        };
        
        // Add trim start if user selected a specific starting point
        if (musicTrimStart !== undefined && musicTrimStart > 0) {
          audioClip.asset.trim = musicTrimStart;
        }
        
        audioClips.push(audioClip);
      }

      payload.timeline.tracks.push({
        clips: audioClips,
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
