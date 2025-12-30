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

// Generate wedding image using Cloudinary transformations
async function generateWeddingImage(
  brideName: string,
  groomName: string,
  date: Date,
  place: string
): Promise<{ url: string; publicId: string }> {
  const formattedDate = formatDateGerman(date);
  
  // Create a unique public ID for this image
  const publicId = `wedding-info/${Date.now()}-${brideName}-${groomName}`.replace(/\s+/g, "-");
  
  // Use Cloudinary's text overlay feature to create the image
  // We'll create a base image and add text overlays
  const baseImageUrl = cloudinary.url("wedding-app/wedding-bg", {
    transformation: [
      { width: 1920, height: 1080, crop: "fill", gravity: "center" },
      { effect: "brightness:-10" },
      // Decorative overlay
      {
        overlay: {
          font_family: "Playfair Display",
          font_size: 80,
          font_weight: "bold",
          text: `${brideName}`,
        },
        color: "#FFFFFF",
        gravity: "center",
        y: -120,
      },
      // Heart symbol
      {
        overlay: {
          font_family: "Arial",
          font_size: 60,
          text: "♥",
        },
        color: "#F59E0B",
        gravity: "center",
        y: -20,
      },
      // Groom name
      {
        overlay: {
          font_family: "Playfair Display",
          font_size: 80,
          font_weight: "bold",
          text: `${groomName}`,
        },
        color: "#FFFFFF",
        gravity: "center",
        y: 80,
      },
      // Date
      {
        overlay: {
          font_family: "Lato",
          font_size: 40,
          text: formattedDate,
        },
        color: "#FCD34D",
        gravity: "center",
        y: 200,
      },
      // Place (if not too long)
      {
        overlay: {
          font_family: "Lato",
          font_size: 30,
          text: place.length > 50 ? place.substring(0, 47) + "..." : place,
        },
        color: "#E5E7EB",
        gravity: "center",
        y: 260,
      },
    ],
  });

  // Since we can't directly upload a generated URL, we'll use a different approach
  // Upload a generated image using Cloudinary's upload with transformations
  
  try {
    // First, check if there's a base wedding background, if not use a gradient
    const result = await cloudinary.uploader.upload(
      `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/v1/wedding-app/wedding-bg.jpg`,
      {
        public_id: publicId,
        transformation: [
          { width: 1920, height: 1080, crop: "fill" },
          { effect: "colorize:80", color: "#1a1a2e" },
          {
            overlay: {
              font_family: "Playfair Display",
              font_size: 90,
              font_weight: "bold",
              text: brideName,
            },
            color: "#FFFFFF",
            gravity: "center",
            y: -150,
          },
          {
            overlay: {
              font_family: "Sacramento",
              font_size: 70,
              text: "&",
            },
            color: "#F59E0B",
            gravity: "center",
            y: -30,
          },
          {
            overlay: {
              font_family: "Playfair Display",
              font_size: 90,
              font_weight: "bold",
              text: groomName,
            },
            color: "#FFFFFF",
            gravity: "center",
            y: 90,
          },
          {
            overlay: {
              font_family: "Lato",
              font_size: 45,
              text: formattedDate,
            },
            color: "#FCD34D",
            gravity: "center",
            y: 230,
          },
          {
            overlay: {
              font_family: "Lato",
              font_size: 35,
              text: place.length > 40 ? place.substring(0, 37) + "..." : place,
            },
            color: "#D1D5DB",
            gravity: "center",
            y: 300,
          },
        ],
        folder: "wedding-info-images",
      }
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    // If the base image doesn't exist, create one with a solid color background
    console.log("Creating image with solid background...");
    
    // Use a data URL for a gradient background
    const gradientDataUrl = "data:image/svg+xml;base64," + Buffer.from(`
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
      </svg>
    `).toString("base64");

    const result = await cloudinary.uploader.upload(gradientDataUrl, {
      public_id: publicId,
      transformation: [
        { width: 1920, height: 1080 },
        {
          overlay: {
            font_family: "Playfair Display",
            font_size: 90,
            font_weight: "bold",
            text: brideName,
          },
          color: "#FFFFFF",
          gravity: "center",
          y: -150,
        },
        {
          overlay: {
            font_family: "Sacramento",
            font_size: 70,
            text: "&",
          },
          color: "#F59E0B",
          gravity: "center",
          y: -30,
        },
        {
          overlay: {
            font_family: "Playfair Display",
            font_size: 90,
            font_weight: "bold",
            text: groomName,
          },
          color: "#FFFFFF",
          gravity: "center",
          y: 90,
        },
        {
          overlay: {
            font_family: "Lato",
            font_size: 45,
            text: formattedDate,
          },
          color: "#FCD34D",
          gravity: "center",
          y: 230,
        },
        {
          overlay: {
            font_family: "Lato",
            font_size: 35,
            text: place.length > 40 ? place.substring(0, 37) + "..." : place,
          },
          color: "#D1D5DB",
          gravity: "center",
          y: 300,
        },
      ],
      folder: "wedding-info-images",
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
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

