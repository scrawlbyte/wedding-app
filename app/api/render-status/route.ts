import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { renderId } = await req.json();

    const res = await fetch(
      `${process.env.SHOTSTACK_API_URL}/render/${renderId}`,
      {
        method: "GET",
        headers: { "x-api-key": process.env.SHOTSTACK_API_KEY || "" },
      }
    );

    const data = await res.json();
    console.log({ data });
    return NextResponse.json({
      status: data.response?.status,
      url: data.response?.url,
    });
  } catch (err) {
    console.error("Shotstack status error:", err);
    return NextResponse.json({ status: "error", url: null });
  }
}
