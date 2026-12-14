import { getAuthUser } from "../../../../../lib/getAuthUser";
import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";
import Marriage from "../../../../../models/Marriage";
import cloudinary from "../../../../../lib/cloudinary";

function formatDateGerman(date: Date): string {
  return new Date(date).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function nameFontSize(name: string): number {
  const length = name.trim().length;
  if (length > 18) {
    return 52;
  }
  if (length > 12) {
    return 62;
  }
  return 72;
}

async function generateWeddingImage(
  brideName: string,
  groomName: string,
  date: Date,
  place: string
): Promise<{ url: string; publicId: string }> {
  const formattedDate = formatDateGerman(date);
  const timestamp = Date.now();
  const publicId = `wedding-info-images/wedding-${timestamp}`;

  const safeBrideName = escapeXml(brideName.trim());
  const safeGroomName = escapeXml(groomName.trim());
  const safeDate = escapeXml(formattedDate);
  const truncatedPlace = place.length > 48 ? `${place.substring(0, 45)}...` : place;
  const safePlace = escapeXml(truncatedPlace);
  const brideSize = nameFontSize(brideName);
  const groomSize = nameFontSize(groomName);

  // 16:9 editorial title card used at the start and end of generated videos.
  const svgBackground = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="cardWash" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F7F1E8"/>
          <stop offset="55%" stop-color="#F3EBDF"/>
          <stop offset="100%" stop-color="#EFE4D4"/>
        </linearGradient>
      </defs>

      <rect width="1920" height="1080" fill="url(#cardWash)"/>
      <rect x="56" y="56" width="1808" height="968" fill="none" stroke="#C4A574" stroke-width="1.25" opacity="0.7"/>
      <rect x="72" y="72" width="1776" height="936" fill="none" stroke="#D8C4A3" stroke-width="0.6" opacity="0.55"/>

      <text x="960" y="248" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="18" letter-spacing="10" fill="#8A7355">DIE HOCHZEIT VON</text>

      <text x="960" y="430" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${brideSize}" fill="#2C241C">${safeBrideName}</text>

      <text x="960" y="512" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-style="italic" fill="#A0845C">und</text>

      <text x="960" y="620" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${groomSize}" fill="#2C241C">${safeGroomName}</text>

      <line x1="860" y1="690" x2="1060" y2="690" stroke="#C4A574" stroke-width="1"/>

      <text x="960" y="748" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="26" letter-spacing="2" fill="#5C4A38">${safeDate}</text>
      <text x="960" y="798" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" letter-spacing="3" fill="#8A7355">${safePlace}</text>
    </svg>
  `.trim();

  const svgDataUrl = "data:image/svg+xml;base64," + Buffer.from(svgBackground).toString("base64");

  try {
    const result = await cloudinary.uploader.upload(svgDataUrl, {
      public_id: publicId,
      format: "png",
      transformation: [{ width: 1920, height: 1080, crop: "fill" }],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    throw error;
  }
}

async function deleteWeddingImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Error deleting old wedding image:", error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    await connectMongoDB();
    const user = await User.findById(authUser.id);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const marriage = await Marriage.findOne({ userId: user._id });
    if (!marriage) {
      return NextResponse.json(
        { success: false, message: "No marriage info found. Please create marriage info first." },
        { status: 404 }
      );
    }

    if (marriage.weddingImagePublicId) {
      await deleteWeddingImage(marriage.weddingImagePublicId);
    }

    const { url, publicId } = await generateWeddingImage(
      marriage.brideName,
      marriage.groomName,
      marriage.date,
      marriage.place
    );

    marriage.weddingImageUrl = url;
    marriage.weddingImagePublicId = publicId;
    await marriage.save();

    return NextResponse.json({
      success: true,
      message: "Wedding image generated successfully",
      data: {
        weddingImageUrl: url,
      },
    });
  } catch (err: any) {
    console.error("Error generating wedding image:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Error generating wedding image" },
      { status: 500 }
    );
  }
}
