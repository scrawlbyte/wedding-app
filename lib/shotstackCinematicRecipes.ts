export type CinematicTemplateId = "slideshow" | "promo" | "textOverlay" | string;

export type CinematicMarriageInfo = {
  brideName?: string | null;
  groomName?: string | null;
  date?: string | null;
  place?: string | null;
  weddingImageUrl?: string | null;
};

export type NormalizedMediaFile = {
  mediaPath: string;
  mediaType: "image" | "video" | string;
};

type Transition = { in: string; out: string };

export type CinematicRecipe = {
  id: CinematicTemplateId;
  background: string;
  resolution: "sd" | "hd" | "1080";
  imageClipDuration: number;
  videoClipDuration: number;
  introDuration: number;
  outroDuration: number;
  musicVolume: number;
  transitions: Transition[];
  effects: string[];
};

const TRANSITION_OVERLAP_SECONDS = 1;

const RECIPES: Record<string, CinematicRecipe> = {
  slideshow: {
    id: "slideshow",
    background: "#F4EFE6",
    resolution: "hd",
    imageClipDuration: 4.2,
    videoClipDuration: 4.2,
    introDuration: 4.4,
    outroDuration: 4.4,
    musicVolume: 0.42,
    transitions: [
      { in: "fade", out: "fade" },
      { in: "fade", out: "fade" },
    ],
    effects: ["zoomIn", "zoomOut"],
  },
  promo: {
    id: "promo",
    background: "#000000",
    resolution: "hd",
    imageClipDuration: 2.8,
    videoClipDuration: 4.5,
    introDuration: 3.8,
    outroDuration: 3.8,
    musicVolume: 0.55,
    transitions: [
      { in: "fade", out: "fade" },
      { in: "slideLeft", out: "slideRight" },
      { in: "fade", out: "fade" },
    ],
    effects: ["zoomIn", "zoomOut"],
  },
  textOverlay: {
    id: "textOverlay",
    background: "#F4EFE6",
    resolution: "1080",
    imageClipDuration: 3.6,
    videoClipDuration: 5.2,
    introDuration: 4.6,
    outroDuration: 4.6,
    musicVolume: 0.48,
    transitions: [
      { in: "fade", out: "fade" },
      { in: "reveal", out: "reveal" },
      { in: "fade", out: "fade" },
    ],
    effects: ["zoomIn", "zoomOut"],
  },
};

const FALLBACK_RECIPE = RECIPES.slideshow;

export function getCinematicRecipe(templateId: string): CinematicRecipe {
  return RECIPES[templateId] || FALLBACK_RECIPE;
}

function pickStyle(recipe: CinematicRecipe, index: number): { transition?: Transition; effect?: string } {
  const transition = recipe.transitions[index % recipe.transitions.length];
  const effect = recipe.effects[index % recipe.effects.length];
  return { transition, effect };
}

function absoluteMediaSrc(mediaPath: string, domain?: string): string {
  if (/^https?:\/\//i.test(mediaPath)) {
    return mediaPath;
  }
  const base = (domain || "").replace(/\/$/, "");
  const path = mediaPath.startsWith("/") ? mediaPath : `/${mediaPath}`;
  return `${base}${path}`;
}

function weddingCardClip(options: {
  src: string;
  start: number;
  length: number;
  recipe: CinematicRecipe;
  hardCut?: boolean;
}) {
  const clip: any = {
    asset: { type: "image", src: options.src },
    start: options.start,
    length: options.length,
    fit: "contain",
    position: "center",
    scale: 1,
  };
  if (!options.hardCut) {
    clip.transition = { in: "fade", out: "fade" };
    clip.effect = options.recipe.effects[0] || "zoomIn";
  }
  return clip;
}

export function buildCinematicTimeline(options: {
  templateId: string;
  files: NormalizedMediaFile[];
  ratio?: string;
  animation?: string;
  musicUrl?: string | null;
  musicTrimStart?: number;
  musicTrimEnd?: number;
  marriage?: CinematicMarriageInfo | null;
  domain?: string;
  basePayload?: any;
}) {
  const recipe = getCinematicRecipe(options.templateId);
  const weddingImageUrl = options.marriage?.weddingImageUrl?.trim() || "";

  const payload = JSON.parse(JSON.stringify(options.basePayload || {}));
  payload.timeline = payload.timeline || {};
  payload.timeline.background = recipe.background;
  payload.timeline.tracks = [];
  payload.output = {
    ...(payload.output || {}),
    format: "mp4",
    resolution: recipe.resolution,
    aspectRatio: options.ratio || "16:9",
  };

  const mediaTrackClips: any[] = [];
  let currentStart = 0;
  let styleIndex = 0;
  const animation = options.animation || "";
  const cinematic = animation === "cinematic";
  const hardCut = animation === "none";

  const appendClip = (clip: any) => {
    const shouldOverlap = Boolean(clip.transition) && mediaTrackClips.length > 0;
    clip.start = shouldOverlap ? Math.max(0, currentStart - TRANSITION_OVERLAP_SECONDS) : currentStart;
    mediaTrackClips.push(clip);
    currentStart = clip.start + clip.length;
  };

  if (weddingImageUrl) {
    const introLength = hardCut ? 3 : recipe.introDuration;
    appendClip(
      weddingCardClip({
        src: weddingImageUrl,
        start: currentStart,
        length: introLength,
        recipe,
        hardCut,
      }),
    );
  }

  const mediaFiles = options.files.filter((file) => Boolean(file?.mediaPath));
  mediaFiles.forEach((file, index) => {
    const isVideo = file.mediaType === "video";
    const baseDuration = isVideo ? recipe.videoClipDuration : recipe.imageClipDuration;
    // Keine: 3s full-frame holds with hard cuts, matching the Basic reference film.
    const duration = hardCut ? 3 : cinematic ? baseDuration + (isVideo ? 1.2 : 1.4) : baseDuration;
    const style = pickStyle(recipe, styleIndex++);

    let transition = style.transition;
    let effect = style.effect;
    if (cinematic) {
      transition = { in: "fade", out: "fade" };
      effect = index % 2 === 0 ? "zoomIn" : "zoomOut";
    } else if (animation && animation !== "random" && animation !== "none") {
      if (animation === "fade") {
        transition = { in: "fade", out: "fade" };
        effect = "zoomIn";
      } else if (animation === "slide") {
        transition = { in: "slideLeft", out: "slideRight" };
        effect = "zoomIn";
      } else if (animation === "blur") {
        transition = { in: "reveal", out: "reveal" };
        effect = "zoomIn";
      }
    } else if (animation === "none") {
      transition = undefined;
      effect = undefined;
    }

    appendClip({
      asset: {
        type: isVideo ? "video" : "image",
        src: absoluteMediaSrc(file.mediaPath, options.domain),
      },
      start: currentStart,
      length: duration,
      fit: "cover",
      position: "center",
      scale: 1,
      ...(transition ? { transition } : {}),
      ...(effect ? { effect } : {}),
    });
  });

  if (weddingImageUrl) {
    const outroLength = hardCut ? 3 : recipe.outroDuration;
    appendClip(
      weddingCardClip({
        src: weddingImageUrl,
        start: currentStart,
        length: outroLength,
        recipe,
        hardCut,
      }),
    );
  }

  payload.timeline.tracks.push({ clips: mediaTrackClips });

  const totalVideoDuration = currentStart;

  if (options.musicUrl) {
    const audioClips: any[] = [];
    const hasTrimRange =
      options.musicTrimStart !== undefined &&
      options.musicTrimEnd !== undefined &&
      Number(options.musicTrimEnd) > Number(options.musicTrimStart);
    const trimStart = Number(options.musicTrimStart || 0);
    const trimDuration = hasTrimRange
      ? Number(options.musicTrimEnd) - Number(options.musicTrimStart)
      : null;

    if (hasTrimRange && trimDuration) {
      let audioStart = 0;
      while (audioStart < totalVideoDuration) {
        const remaining = totalVideoDuration - audioStart;
        const clipLength = Math.min(trimDuration, remaining);
        audioClips.push({
          asset: {
            type: "audio",
            src: options.musicUrl,
            volume: recipe.musicVolume,
            trim: trimStart,
          },
          start: audioStart,
          length: clipLength,
        });
        audioStart += trimDuration;
      }
    } else {
      const audioClip: any = {
        asset: {
          type: "audio",
          src: options.musicUrl,
          volume: recipe.musicVolume,
        },
        start: 0,
        length: totalVideoDuration,
      };
      if (trimStart > 0) {
        audioClip.asset.trim = trimStart;
      }
      audioClips.push(audioClip);
    }

    payload.timeline.tracks.push({ clips: audioClips });
  }

  return {
    payload,
    recipe,
    totalVideoDuration,
    mediaClipCount: mediaTrackClips.length,
  };
}
