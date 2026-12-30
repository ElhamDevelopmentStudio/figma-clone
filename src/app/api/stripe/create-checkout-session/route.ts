import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

function resolveAllowedOrigin(origin: string | null): string {
  const domain = process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000";
  const scheme = process.env.NEXT_PUBLIC_SCHEME || "http://";
  const fallback = `${scheme}${domain}`;
  if (!origin) return fallback;
  try {
    const parsed = new URL(origin);
    if (parsed.host === domain || parsed.host.endsWith(`.${domain}`)) {
      return origin;
    }
  } catch {
    // ignore malformed origin
  }
  return fallback;
}

export async function POST(req: Request) {
  let body: {
    subAccountConnectAccId?: string;
    prices?: { recurring: boolean; productId: string }[];
    subAccountId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { subAccountConnectAccId, prices, subAccountId } = body;
  const allowedOrigin = resolveAllowedOrigin(req.headers.get("origin"));

  if (!subAccountConnectAccId || !subAccountId || !Array.isArray(prices) || !prices.length) {
    return NextResponse.json(
      { error: "Stripe Account Id, subAccountId, or price id is missing" },
      { status: 400 }
    );
  }

  // Verify the connected account belongs to the requested subAccount in DB
  const subAccount = await db.subAccount.findUnique({
    where: { id: subAccountId },
    select: { id: true, connectAccountId: true },
  });
  if (!subAccount || subAccount.connectAccountId !== subAccountConnectAccId) {
    return NextResponse.json(
      { error: "Connected Stripe account does not match subaccount" },
      { status: 403 }
    );
  }

  if (
    !process.env.NEXT_PUBLIC_PLATFORM_SUBSCRIPTION_PERCENT ||
    !process.env.NEXT_PUBLIC_PLATFORM_ONETIME_FEE ||
    !process.env.NEXT_PUBLIC_PLATFORM_AGENY_PERCENT
  ) {
    return NextResponse.json(
      { error: "Platform fee configuration missing" },
      { status: 500 }
    );
  }

  const subscriptionPriceExists = prices.find((price) => price.recurring);

  try {
    const session = await stripe.checkout.sessions.create(
      {
        line_items: prices.map((price) => ({
          price: price.productId,
          quantity: 1,
        })),
        ...(subscriptionPriceExists && {
          subscription_data: {
            metadata: { connectAccountSubscriptions: "true" },
            application_fee_percent:
              +process.env.NEXT_PUBLIC_PLATFORM_SUBSCRIPTION_PERCENT,
          },
        }),
        ...(!subscriptionPriceExists && {
          payment_intent_data: {
            metadata: { connectAccountPayments: "true" },
            application_fee_amount:
              +process.env.NEXT_PUBLIC_PLATFORM_ONETIME_FEE * 100,
          },
        }),
        mode: subscriptionPriceExists ? "subscription" : "payment",
        ui_mode: "embedded",
        redirect_on_completion: "never",
      },
      { stripeAccount: subAccountConnectAccId }
    );

    return NextResponse.json(
      { clientSecret: session.client_secret },
      {
        headers: {
          "Access-Control-Allow-Origin": allowedOrigin,
          "Access-Control-Allow-Methods": "GET,OPTIONS,POST",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          Vary: "Origin",
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to create checkout session" },
      { status: 500 }
    );
  }
}

export async function OPTIONS(request: Request) {
  const allowedOrigin = resolveAllowedOrigin(request.headers.get("origin"));
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  });
}
