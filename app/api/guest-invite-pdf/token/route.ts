import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/authOptions";
import { connectMongoDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import Purchase from "../../../../models/Purchase";
import { createPdfDownloadToken } from "../../../../lib/pdfInviteToken";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const userId = body?.userId as string | undefined;
    const templateId = body?.templateId as string | undefined;
    if (!userId || !templateId) {
      return NextResponse.json(
        { success: false, message: "userId and templateId required" },
        { status: 400 }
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
    if (String(user._id) !== String(userId)) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const hasPurchase = await Purchase.exists({
      userId: String(userId),
      templateId: String(templateId),
    });
    if (!hasPurchase) {
      return NextResponse.json(
        { success: false, message: "No purchase for this template" },
        { status: 403 }
      );
    }

    const token = createPdfDownloadToken(String(userId), String(templateId));
    const base = (
      process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.NEXTAUTH_URL ||
      ""
    ).replace(/\/$/, "");
    const url = `${base}/api/guest-invite-pdf?token=${encodeURIComponent(token)}`;

    return NextResponse.json({ success: true, url });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
