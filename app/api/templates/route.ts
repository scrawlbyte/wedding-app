import { NextResponse } from "next/server";
import templates from "./templates";

export async function GET() {
  try {
    const templateList = Object.values(templates).map(({ id, name, img }) => ({
      id,
      name,
      img,
    }));
    return NextResponse.json({
      success: true,
      templates: templateList,
    });
  } catch (err) {
    console.error("Error returning templates:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load templates" },
      { status: 500 }
    );
  }
}
