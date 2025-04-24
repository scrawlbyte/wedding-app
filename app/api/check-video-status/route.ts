import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  console.log("📨 Got ID in backend:", id);

  if (!id) {
    return NextResponse.json({ success: false, message: "Missing render ID" }, { status: 400 });
  }

  try {
    const apiUrl = `${process.env.SHOTSTACK_API_URL}/render/${id}`;
    const apiKey = process.env.SHOTSTACK_API_KEY || "";

    console.log("🔍 Fetching from:", apiUrl);
    console.log("🔑 Using API key:", apiKey ? "[PROVIDED]" : "[MISSING]");

    const shotstackRes = await fetch(apiUrl, {
      headers: {
        "x-api-key": apiKey,
      },
    });

    if (!shotstackRes.ok) {
      const errorText = await shotstackRes.text();
      console.error("❌ Shotstack error response:", errorText);
      return NextResponse.json({ success: false, message: "Shotstack API error", details: errorText }, { status: shotstackRes.status });
    }

    const data = await shotstackRes.json();
    console.log("🧾 Full Shotstack response:", data);

    const status = data?.response?.status;
    const videoUrl = data?.response?.url;

    console.log("📦 Render status:", status);
    console.log("🔗 Video URL:", videoUrl);

    if (status === "done" && videoUrl) {
      return NextResponse.json({ success: true, url: videoUrl });
    } else if (status === "failed") {
      return NextResponse.json({ success: false, message: "Render failed." }, { status: 500 });
    } else {
      return NextResponse.json({ success: false, message: `Render is still ${status}.` }, { status: 202 });
    }

  } catch (err) {
    console.error("🔥 Catch error:", err);
    return NextResponse.json({
      success: false,
      message: "Failed to check status",
      error: err instanceof Error ? err.message : err
    }, { status: 500 });
  }
}
