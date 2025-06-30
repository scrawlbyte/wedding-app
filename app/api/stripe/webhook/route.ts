import { buffer } from "micro";
import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
import { connectMongoDB } from "../../../../lib/mongodb";
import Purchase from "../../../../models/Purchase";

export const config = {
  api: {
    bodyParser: false, // ✅ Important
  },
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end("Method Not Allowed");
  }

  const sig = req.headers["stripe-signature"]!;
  const rawBody = await buffer(req);

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("❌ Signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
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
      return res.status(500).send("Database Error");
    }
  }

  res.status(200).send("Success");
}
