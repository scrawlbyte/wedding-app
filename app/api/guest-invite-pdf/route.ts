import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectMongoDB } from "../../../lib/mongodb";
import Purchase from "../../../models/Purchase";
import Marriage from "../../../models/Marriage";
import { verifyPdfDownloadToken } from "../../../lib/pdfInviteToken";
import { buildGuestInvitePdfBuffer } from "../../../lib/buildGuestInvitePdf";

export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("token");
    if (!token) {
      return NextResponse.json(
        { success: false, message: "token required" },
        { status: 400 }
      );
    }

    const payload = verifyPdfDownloadToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired link" },
        { status: 403 }
      );
    }

    const { userId, templateId } = payload;

    await connectMongoDB();

    const hasPurchase = await Purchase.exists({
      userId: String(userId),
      templateId: String(templateId),
    });
    if (!hasPurchase) {
      return NextResponse.json(
        { success: false, message: "Purchase not found" },
        { status: 403 }
      );
    }

    const base = (
      process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.NEXTAUTH_URL ||
      ""
    ).replace(/\/$/, "");
    const guestUploadUrl = `${base}/upload-photos?templateId=${encodeURIComponent(
      templateId
    )}&userId=${encodeURIComponent(userId)}&userType=guest`;

    let brideName = "Braut";
    let groomName = "Bräutigam";
    let marriageDate = "";
    let location = "";

    const uid = mongoose.Types.ObjectId.isValid(userId)
      ? new mongoose.Types.ObjectId(userId)
      : userId;

    type MarriageLean = {
      brideName?: string;
      groomName?: string;
      date?: Date;
      place?: string;
    };
    const marriage = (await Marriage.findOne({ userId: uid }).lean()) as
      | MarriageLean
      | null;
    if (marriage) {
      brideName = String(marriage.brideName || brideName);
      groomName = String(marriage.groomName || groomName);
      if (marriage.date) {
        marriageDate = new Date(marriage.date).toLocaleDateString("de-DE", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        });
      }
      location = String(marriage.place || "");
    }

    if (!marriageDate) {
      marriageDate = new Date().toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    }

    const pdfBuffer = await buildGuestInvitePdfBuffer({
      brideName,
      groomName,
      marriageDate,
      location,
      guestUploadUrl,
    });

    const safeSlug = `${brideName}-${groomName}`
      .replace(/[^\w\u00C0-\u024f\-]+/gi, "-")
      .replace(/-+/g, "-")
      .slice(0, 80);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="gast-einladung-${safeSlug}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
