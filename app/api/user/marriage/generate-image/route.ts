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

// Generate wedding image using SVG with embedded text (transparent background)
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
  const truncatedPlace = place.length > 50 ? place.substring(0, 47) + "..." : place;
  const safePlace = escapeXml(truncatedPlace);
  
  // Create SVG with transparent background - elegant warm color scheme
  // Using 1080x1920 (9:16) to match vertical video format
  const svgBackground = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">
      <defs>
        <!-- Warm gold gradient for names -->
        <linearGradient id="nameGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#B45309;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#D97706;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#B45309;stop-opacity:1" />
        </linearGradient>
        
        <!-- Soft shadow for depth -->
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#78350F" flood-opacity="0.4"/>
        </filter>
      </defs>
      
      <!-- Transparent background -->
      
      <!-- Decorative top element -->
      <line x1="390" y1="830" x2="690" y2="830" stroke="#D97706" stroke-width="2"/>
      <circle cx="540" cy="830" r="5" fill="#F59E0B"/>
      
      <!-- Bride Name - Deep Amber -->
      <text x="540" y="920" text-anchor="middle" font-family="Georgia, serif" font-size="74" font-weight="bold" fill="#92400E" filter="url(#softShadow)">${safeBrideName}</text>
      
      <!-- Heart symbol - Warm Orange -->
      <text x="540" y="1000" text-anchor="middle" font-family="Georgia, serif" font-size="54" fill="#EA580C">♥</text>
      
      <!-- Groom Name - Deep Amber -->
      <text x="540" y="1080" text-anchor="middle" font-family="Georgia, serif" font-size="74" font-weight="bold" fill="#92400E" filter="url(#softShadow)">${safeGroomName}</text>
      
      <!-- Decorative middle element -->
      <line x1="420" y1="1130" x2="510" y2="1130" stroke="#D97706" stroke-width="1.5"/>
      <circle cx="540" cy="1130" r="4" fill="#F59E0B"/>
      <line x1="570" y1="1130" x2="660" y2="1130" stroke="#D97706" stroke-width="1.5"/>
      
      <!-- Date - Golden Amber -->
      <text x="540" y="1195" text-anchor="middle" font-family="Georgia, serif" font-size="36" font-style="italic" fill="#B45309" filter="url(#softShadow)">${safeDate}</text>
      
      <!-- Place - Soft Brown -->
      <text x="540" y="1250" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" fill="#78350F" opacity="0.9">${safePlace}</text>
      
      <!-- Decorative bottom element -->
      <line x1="390" y1="1300" x2="690" y2="1300" stroke="#D97706" stroke-width="2"/>
      <circle cx="540" cy="1300" r="5" fill="#F59E0B"/>
    </svg>
  `.trim();

  const svgDataUrl = "data:image/svg+xml;base64," + Buffer.from(svgBackground).toString("base64");

  try {
    const result = await cloudinary.uploader.upload(svgDataUrl, {
      public_id: publicId,
      format: "png",
      transformation: [
        { width: 1080, height: 1920 }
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

