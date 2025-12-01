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
    const purchases = await Purchase.find({ userId }).sort({ createdAt: -1 });

    // Get unique templateIds
    const uniqueTemplateIds = [...new Set(purchases.map((p) => p.templateId))];

    // Get template details from localTemplates
    const purchasedTemplates = uniqueTemplateIds
      .map((templateId) => {
        const template = localTemplates.find((t) => t.id === templateId);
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

    return NextResponse.json({
      success: true,
      templates: purchasedTemplates,
    });
  } catch (error: any) {
    console.error("Fetch purchases error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

