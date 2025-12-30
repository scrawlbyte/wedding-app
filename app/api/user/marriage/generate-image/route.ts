import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/authOptions";
import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";
import Marriage from "../../../../../models/Marriage";
import cloudinary from "../../../../../lib/cloudinary";

// Helper function to format date in German
function formatDateGerman(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return new Date(date).toLocaleDateString("de-DE", options);
}

// Helper function to escape XML special characters for SVG
function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Generate wedding image using SVG with embedded text
async function generateWeddingImage(
  brideName: string,
  groomName: string,
  date: Date,
  place: string
): Promise<{ url: string; publicId: string }> {
  const formattedDate = formatDateGerman(date);
  
  // Create a unique public ID for this image
  const timestamp = Date.now();
  const publicId = `wedding-info-images/wedding-${timestamp}`;
  
  // Escape text for XML/SVG
  const safeBrideName = escapeXml(brideName);
  const safeGroomName = escapeXml(groomName);
  const safeDate = escapeXml(formattedDate);
  const truncatedPlace = place.length > 40 ? place.substring(0, 37) + "..." : place;
  const safePlace = escapeXml(truncatedPlace);
  
  // Create SVG with wedding info text
  const svgBackground = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#16213e;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0f3460;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)"/>
      <circle cx="960" cy="540" r="400" fill="none" stroke="#F59E0B" stroke-width="2" opacity="0.3"/>
      <circle cx="960" cy="540" r="350" fill="none" stroke="#F59E0B" stroke-width="1" opacity="0.2"/>
      
      <!-- Decorative line top -->
      <line x1="660" y1="300" x2="1260" y2="300" stroke="#F59E0B" stroke-width="1" opacity="0.5"/>
      
      <!-- Bride Name -->
      <text x="960" y="400" text-anchor="middle" font-family="Georgia, serif" font-size="80" font-weight="bold" fill="#FFFFFF">${safeBrideName}</text>
      
      <!-- Ampersand with hearts -->
      <text x="960" y="500" text-anchor="middle" font-family="Georgia, serif" font-size="60" font-style="italic" fill="#F59E0B">&#x2665;</text>
      
      <!-- Groom Name -->
      <text x="960" y="600" text-anchor="middle" font-family="Georgia, serif" font-size="80" font-weight="bold" fill="#FFFFFF">${safeGroomName}</text>
      
      <!-- Decorative line middle -->
      <line x1="760" y1="660" x2="1160" y2="660" stroke="#F59E0B" stroke-width="1" opacity="0.5"/>
      
      <!-- Date -->
      <text x="960" y="730" text-anchor="middle" font-family="Arial, sans-serif" font-size="45" fill="#FCD34D">${safeDate}</text>
      
      <!-- Place -->
      <text x="960" y="790" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" fill="#D1D5DB">${safePlace}</text>
      
      <!-- Decorative line bottom -->
      <line x1="660" y1="840" x2="1260" y2="840" stroke="#F59E0B" stroke-width="1" opacity="0.5"/>
    </svg>
  `.trim();

  const svgDataUrl = "data:image/svg+xml;base64," + Buffer.from(svgBackground).toString("base64");

  try {
    const result = await cloudinary.uploader.upload(svgDataUrl, {
      public_id: publicId,
      format: "png",
      transformation: [
        { width: 1920, height: 1080 }
      ],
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

// Delete old wedding image from Cloudinary
async function deleteWeddingImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Error deleting old wedding image:", error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    await connectMongoDB();
    const user = await User.findOne({ email: session.user.email });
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

    // Delete old image if exists
    if (marriage.weddingImagePublicId) {
      await deleteWeddingImage(marriage.weddingImagePublicId);
    }

    // Generate new wedding image
    const { url, publicId } = await generateWeddingImage(
      marriage.brideName,
      marriage.groomName,
      marriage.date,
      marriage.place
    );

    // Update marriage record with new image URL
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

