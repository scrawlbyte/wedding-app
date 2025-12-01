
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { connectMongoDB } from "../../../../lib/mongodb";
import Purchase from "../../../../models/Purchase";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-05-28.basil",
});

export async function POST(req: NextRequest) {
    const sig = req.headers.get("stripe-signature")!;
    const rawBody = await req.arrayBuffer();

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            Buffer.from(rawBody),
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err: any) {
        console.error("❌ Signature verification failed:", err.message);
        return NextResponse.json(
            { error: `Webhook Error: ${err.message}` },
            { status: 400 }
        );
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;

        const templateId = session.metadata?.templateId;
        const userId = session.metadata?.userId;
        const transactionId = session.payment_intent?.toString() ?? "";
        const email = session.customer_email ?? "";
        const paymentMethod = session.payment_method_types?.[0] ?? "unknown";

        console.log("🔔 Webhook received - checkout.session.completed");
        console.log("📋 Session metadata:", { templateId, userId, email });
        console.log("💳 Transaction ID:", transactionId);

        if (!templateId || !userId) {
            console.error("❌ Missing required fields:", { templateId, userId });
            return NextResponse.json(
                { error: "Missing templateId or userId in metadata" },
                { status: 400 }
            );
        }

        try {
            await connectMongoDB();
            
            // Check if purchase already exists (avoid duplicates)
            const existingPurchase = await Purchase.findOne({
                userId,
                templateId,
            });

            if (existingPurchase) {
                console.log("ℹ️ Purchase already exists, skipping creation:", {
                    purchaseId: existingPurchase._id,
                    userId: existingPurchase.userId,
                    templateId: existingPurchase.templateId,
                });
                return NextResponse.json({ 
                    success: true, 
                    message: "Purchase already exists",
                    purchaseId: existingPurchase._id,
                });
            }

            const purchase = await Purchase.create({
                userId,
                email,
                templateId,
                transactionId,
                paymentMethod,
            });

            console.log("✅ Purchase saved successfully:", { 
                purchaseId: purchase._id,
                userId: purchase.userId, 
                email: purchase.email, 
                templateId: purchase.templateId 
            });
        } catch (err: any) {
            console.error("❌ DB error saving purchase:", err);
            console.error("❌ Error details:", {
                message: err.message,
                code: err.code,
                name: err.name,
            });
            return NextResponse.json(
                { error: "Database Error", details: err.message },
                { status: 500 }
            );
        }
    } else {
        console.log("ℹ️ Webhook event type:", event.type);
    }

    return NextResponse.json({ success: true });
}
