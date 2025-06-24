import { NextResponse } from "next/server";
import { videoTemplates } from "./templates"; // Ensure this is a valid import

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      templates: videoTemplates,
    });
  } catch (err) {
    console.error("Error returning templates:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load templates" },
      { status: 500 }
    );
  }
}
