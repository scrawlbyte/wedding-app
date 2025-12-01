import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Purchase from "../../../../models/Purchase";
import User from "../../../../models/User";
import mongoose from "mongoose";

/**
 * Ensure purchase exists in database
 * This is a fallback if the webhook didn't fire or failed
 * Can be called from the success page after payment
 */
export async function POST(req: NextRequest) {
  try {
    await connectMongoDB();

    const body = await req.json();
    const { userId, templateId, email, transactionId, paymentMethod } = body;

    if (!userId || !templateId) {
      return NextResponse.json(
        { success: false, message: "userId and templateId are required" },
        { status: 400 }
      );
    }

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId format" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Check if purchase already exists (avoid duplicates)
    const existingPurchase = await Purchase.findOne({
      userId,
      templateId,
    });

    if (existingPurchase) {
      console.log("✅ Purchase already exists:", existingPurchase._id);
      return NextResponse.json({
        success: true,
        message: "Purchase already exists",
        purchase: existingPurchase,
        isNew: false,
      });
    }

    // Create new purchase
    const purchase = await Purchase.create({
      userId,
      email: email || user.email || "unknown@example.com",
      templateId,
      transactionId: transactionId || `manual-${Date.now()}`,
      paymentMethod: paymentMethod || "manual",
    });

    console.log("✅ Purchase created successfully:", {
      purchaseId: purchase._id,
      userId: purchase.userId,
      templateId: purchase.templateId,
    });

    return NextResponse.json({
      success: true,
      message: "Purchase created successfully",
      purchase: {
        _id: purchase._id,
        userId: purchase.userId,
        templateId: purchase.templateId,
        email: purchase.email,
      },
      isNew: true,
    });
  } catch (error: any) {
    console.error("❌ Error ensuring purchase:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Error creating purchase",
        error: error.name,
      },
      { status: 500 }
    );
  }
}

