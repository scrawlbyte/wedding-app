import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export async function POST(req: Request) {
  try {
    const session = await stripe.checkout.sessions.create({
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
            currency: "eur",
            product_data: {
              name: "Vorlagen-Paket",
            },
            unit_amount: 2900,
          },
          quantity: 1,
        },
      ],
      // payment_intent_data: {
      //   capture_method: "automatic",
      // },
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cancel`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe Error:", error.message);
    return NextResponse.json(
      { error: "Stripe checkout error" },
      { status: 500 }
    );
  }
}
