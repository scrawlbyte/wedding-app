import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Purchase from "../../../../models/Purchase";
import { localTemplates } from "../../../../public/json/templates";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await connectMongoDB();

    const { userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "UserId is required" },
        { status: 400 }
      );
    }

    // Fetch all purchases for this user
    // Try multiple formats since userId might be stored differently
    let purchases = await Purchase.find({ userId }).sort({ createdAt: -1 });
    
    // If no purchases found, try variations
    if (purchases.length === 0) {
      // Try as string
      purchases = await Purchase.find({ userId: String(userId) }).sort({ createdAt: -1 });
    }
    
    if (purchases.length === 0) {
      // Try with trimmed/cleaned userId
      purchases = await Purchase.find({ userId: userId.trim() }).sort({ createdAt: -1 });
    }

    // Debug: Get ALL purchases to see what's in the database
    const allPurchases = await Purchase.find({}).sort({ createdAt: -1 });
    console.log("🔍 Fetching purchases for userId:", userId);
    console.log("📦 Found purchases:", purchases.length);
    console.log("📋 Purchases data:", JSON.stringify(purchases.map(p => ({ userId: p.userId, templateId: p.templateId, email: p.email })), null, 2));
    console.log("🔎 ALL purchases in database:", JSON.stringify(allPurchases.map(p => ({ userId: p.userId, templateId: p.templateId, email: p.email, createdAt: p.createdAt })), null, 2));
    console.log("🔎 Total purchases in DB:", allPurchases.length);

    // Get unique templateIds
    const uniqueTemplateIds = [...new Set(purchases.map((p) => p.templateId))];
    console.log("🎨 Unique templateIds:", uniqueTemplateIds);

    // Get template details from localTemplates
    const purchasedTemplates = uniqueTemplateIds
      .map((templateId) => {
        const template = localTemplates.find((t) => t.id === templateId);
        if (!template) {
          console.warn(`⚠️ Template not found in localTemplates: ${templateId}`);
        }
        return template
          ? {
              id: template.id,
              name: template.name,
              description: template.description,
              img: template.img,
              price: template.price,
            }
          : null;
      })
      .filter((t) => t !== null);

    console.log("✅ Returning templates:", purchasedTemplates.length);

    const purchaseHistory = purchases.map((p) => {
      const template = localTemplates.find((t) => t.id === p.templateId);
      return {
        id: p._id.toString(),
        templateId: p.templateId,
        templateName: template?.name ?? p.templateId,
        description: template?.description ?? "",
        img: template?.img ?? null,
        price: template?.price ?? null,
        purchasedAt: p.createdAt,
        paymentMethod: p.paymentMethod ?? "",
        transactionId: p.transactionId ?? "",
        email: p.email ?? "",
        iapProductId: p.iapProductId ?? null,
      };
    });

    return NextResponse.json({
      success: true,
      templates: purchasedTemplates,
      purchaseHistory,
      debug: {
        userId,
        purchasesCount: purchases.length,
        templateIds: uniqueTemplateIds,
        allPurchasesInDb: allPurchases.length,
        samplePurchases: allPurchases.slice(0, 3).map(p => ({
          userId: p.userId,
          templateId: p.templateId,
          email: p.email,
          createdAt: p.createdAt,
        })),
      },
    });
  } catch (error: any) {
    console.error("Fetch purchases error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// POST endpoint to manually create a purchase (for testing/debugging)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await connectMongoDB();

    const { userId } = await params;
    const body = await request.json();
    const { templateId, email, transactionId, paymentMethod } = body;

    if (!templateId) {
      return NextResponse.json(
        { success: false, message: "templateId is required" },
        { status: 400 }
      );
    }

    // Create purchase manually
    const purchase = await Purchase.create({
      userId: userId,
      email: email || "test@example.com",
      templateId: templateId,
      transactionId: transactionId || `manual-${Date.now()}`,
      paymentMethod: paymentMethod || "manual",
    });

    console.log("✅ Manual purchase created:", purchase);

    return NextResponse.json({
      success: true,
      message: "Purchase created successfully",
      purchase: {
        userId: purchase.userId,
        templateId: purchase.templateId,
        email: purchase.email,
      },
    });
  } catch (error: any) {
    console.error("Create purchase error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

