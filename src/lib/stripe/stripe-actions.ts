"use server";
import Stripe from "stripe";
import { db } from "../db";
import { stripe } from ".";
import { AuthError, requireAgencyAccess, requireSubAccountAccess } from "../auth-guards";

async function requireConnectAccountAccess(stripeAccount: string) {
  const sub = await db.subAccount.findFirst({
    where: { connectAccountId: stripeAccount },
    select: { id: true },
  });
  if (sub) {
    await requireSubAccountAccess(sub.id);
    return;
  }
  const agency = await db.agency.findFirst({
    where: { connectAccountId: stripeAccount },
    select: { id: true },
  });
  if (agency) {
    await requireAgencyAccess(agency.id);
    return;
  }
  throw new AuthError("Connected Stripe account not found", 403);
}

export const subscriptionCreated = async (
  subscription: Stripe.Subscription,
  customerId: string
) => {
  try {
    const agency = await db.agency.findFirst({
      where: {
        customerId,
      },
      include: {
        SubAccount: true,
      },
    });
    if (!agency) {
      throw new Error("Could not find and agency to upsert the subscription.");
    }

    const data = {
      active: subscription.status === "active",
      agencyId: agency.id,
      customerId,
      currentPeriodEndDate: new Date(subscription.current_period_end * 1000),
      //@ts-ignore
      priceId: subscription.plan.id,
      subscritiptionId: subscription.id,
      //@ts-ignore
      plan: subscription.plan.id,
    };

    const res = await db.subscription.upsert({
      where: {
        agencyId: agency.id,
      },
      create: data,
      update: data,
    });
    console.log(`🟢 Created Subscription for ${subscription.id}`);
  } catch (error) {
    console.log("🔴 Error from Create action", error);
  }
};

export const getConnectAccountProducts = async (stripeAccount: string) => {
  await requireConnectAccountAccess(stripeAccount);
  const products = await stripe.products.list(
    {
      active: true,
      limit: 50,
      expand: ["data.default_price"],
    },
    {
      stripeAccount,
    }
  );
  return products.data;
};

export const createConnectAccountProduct = async ({
  stripeAccount,
  name,
  description,
  amountInDollars,
  billingType,
  interval = "month",
  imageUrl,
}: {
  stripeAccount: string;
  name: string;
  description?: string;
  amountInDollars: number;
  billingType: "one_time" | "recurring";
  interval?: "month" | "year";
  imageUrl?: string;
}) => {
  await requireConnectAccountAccess(stripeAccount);
  const unitAmount = Math.round(amountInDollars * 100);
  if (!Number.isFinite(unitAmount) || unitAmount < 50) {
    throw new Error("Price must be at least $0.50");
  }

  const created = await stripe.products.create(
    {
      name: name.trim(),
      description: description?.trim() || undefined,
      images: imageUrl?.trim() ? [imageUrl.trim()] : undefined,
      default_price_data: {
        currency: "usd",
        unit_amount: unitAmount,
        ...(billingType === "recurring"
          ? { recurring: { interval } }
          : {}),
      },
    },
    {
      stripeAccount,
    }
  );

  const expanded = await stripe.products.retrieve(
    created.id,
    { expand: ["default_price"] },
    { stripeAccount }
  );

  return expanded;
};

export const archiveConnectAccountProduct = async (
  stripeAccount: string,
  productId: string
) => {
  await requireConnectAccountAccess(stripeAccount);
  await stripe.products.update(
    productId,
    { active: false },
    { stripeAccount }
  );
  return { archived: true };
};
