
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

        try {
            await connectMongoDB();
            await Purchase.create({
                userId,
                email,
                templateId,
                transactionId,
                paymentMethod,
            });

            console.log("✅ Purchase saved:", { userId, email, templateId });
        } catch (err) {
            console.error("❌ DB error:", err);
            return NextResponse.json(
                { error: "Database Error" },
                { status: 500 }
            );
        }
    }

    return NextResponse.json({ success: true });
}
