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
    // Try both exact match and as string (in case userId is stored differently)
    let purchases = await Purchase.find({ userId }).sort({ createdAt: -1 });
    
    // If no purchases found, try with userId as string
    if (purchases.length === 0) {
      purchases = await Purchase.find({ userId: userId.toString() }).sort({ createdAt: -1 });
    }

    // Debug: Also check all purchases to see what userIds exist
    const allPurchases = await Purchase.find({}).limit(5).sort({ createdAt: -1 });
    console.log("🔍 Fetching purchases for userId:", userId);
    console.log("📦 Found purchases:", purchases.length);
    console.log("📋 Purchases data:", JSON.stringify(purchases.map(p => ({ userId: p.userId, templateId: p.templateId })), null, 2));
    console.log("🔎 Sample of all purchases (first 5):", JSON.stringify(allPurchases.map(p => ({ userId: p.userId, templateId: p.templateId })), null, 2));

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

    return NextResponse.json({
      success: true,
      templates: purchasedTemplates,
      debug: {
        userId,
        purchasesCount: purchases.length,
        templateIds: uniqueTemplateIds,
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

