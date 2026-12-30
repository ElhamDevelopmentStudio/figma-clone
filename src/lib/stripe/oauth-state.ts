import crypto from "crypto";

function getStateSecret() {
  return (
    process.env.CLERK_SECRET_KEY ||
    process.env.STRIPE_WEBHOOK_SECRET ||
    "projex-dev-oauth-state-secret"
  );
}

export function signOAuthState(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getStateSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
  return `${payload}.${sig}`;
}

export function verifyOAuthState(signedState: string): string | null {
  const lastDot = signedState.lastIndexOf(".");
  if (lastDot <= 0) return null;
  const payload = signedState.slice(0, lastDot);
  const sig = signedState.slice(lastDot + 1);
  const expected = crypto
    .createHmac("sha256", getStateSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  return payload;
}
