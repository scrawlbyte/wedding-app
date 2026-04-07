import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import { resolveTemplateIdFromIapProductId } from "../../../../lib/iapProductMap";
import Purchase from "../../../../models/Purchase";
import User from "../../../../models/User";
import mongoose from "mongoose";

/**
 * Mobile in-app purchases (App Store / Play).
 * Web checkout continues to use Stripe + webhook and optionally POST /api/purchases/ensure from the success page.
 */
export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const body = await req.json();
    const { userId, iapProductId, transactionId, platform } = body as {
      userId?: string;
      iapProductId?: string;
      transactionId?: string;
      platform?: string;
    };

    if (!userId || !iapProductId || !transactionId) {
      return NextResponse.json(
        {
          success: false,
          message: "userId, iapProductId, and transactionId are required",
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId format" },
        { status: 400 }
      );
    }

    const templateId = resolveTemplateIdFromIapProductId(iapProductId);
    if (!templateId) {
      return NextResponse.json(
        { success: false, message: "Unknown iapProductId" },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const paymentMethod =
      platform === "android" ? "iap_android" : "iap_ios";

    const existingByTemplate = await Purchase.findOne({ userId, templateId });
    if (existingByTemplate) {
      return NextResponse.json({
        success: true,
        message: "Purchase already exists",
        purchase: existingByTemplate,
        isNew: false,
      });
    }

    const existingByTx = await Purchase.findOne({ userId, transactionId });
    if (existingByTx) {
      return NextResponse.json({
        success: true,
        message: "Transaction already recorded",
        purchase: existingByTx,
        isNew: false,
      });
    }

    const purchase = await Purchase.create({
      userId,
      email: user.email || "unknown@example.com",
      templateId,
      transactionId,
      paymentMethod,
      iapProductId,
    });

    return NextResponse.json({
      success: true,
      message: "IAP purchase recorded",
      purchase: {
        _id: purchase._id,
        userId: purchase.userId,
        templateId: purchase.templateId,
        email: purchase.email,
        paymentMethod: purchase.paymentMethod,
        iapProductId: purchase.iapProductId,
      },
      isNew: true,
    });
  } catch (error: any) {
    console.error("❌ Error recording IAP purchase:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Error recording IAP purchase",
        error: error.name,
      },
      { status: 500 }
    );
  }
}
