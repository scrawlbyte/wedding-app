import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import User from "../../../models/User";
import { connectMongoDB } from "../../../lib/mongodb";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user;

  if (!user || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const templateId = body.templateId;
  const price = body.price;

  if (!templateId) {
    return NextResponse.json({ error: "Missing templateId" }, { status: 400 });
  }

  if (!price) {
    return NextResponse.json({ error: "Missing price" }, { status: 400 });
  }

  await connectMongoDB();
  const dbUser = await User.findOne({ email: user.email });

  const userId = dbUser?._id?.toString() ?? "";
  console.log({ userId });
  const sessionStripe = await stripe.checkout.sessions.create({
    payment_method_types: [
      "card",
      "klarna",
      "ideal",
      "sofort",
      "bancontact",
      "amazon_pay",
      "paypal",
    ],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Wedding Video Template",
          },
          unit_amount: Math.round(price * 100), // Convert dollars to cents
        },
        quantity: 1,
      },
    ],
    metadata: {
      templateId,
      userId, // ✅ Pass userId to webhook
    },
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?templateId=${templateId}&userId=${userId}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/template`,
  });

  return NextResponse.json({ url: sessionStripe.url });
}
