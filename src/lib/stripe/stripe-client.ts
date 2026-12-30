import { loadStripe, Stripe } from "@stripe/stripe-js";

const stripePromiseCache = new Map<string, Promise<Stripe | null>>();

export const getStripe = (connectedAccountId?: string) => {
  const key = connectedAccountId || "__platform__";
  let promise = stripePromiseCache.get(key);
  if (!promise) {
    promise = loadStripe(
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
      connectedAccountId ? { stripeAccount: connectedAccountId } : undefined
    );
    stripePromiseCache.set(key, promise);
  }
  return promise;
};
