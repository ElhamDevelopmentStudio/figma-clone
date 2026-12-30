import crypto from "crypto";

const ALGO = "aes-256-gcm";

function getSecretKey(): Buffer {
  const raw =
    process.env.AI_ENCRYPTION_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    process.env.DATABASE_URL ||
    "projex-dev-ai-secret-fallback-key";
  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptApiKey(plainText: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, getSecretKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptApiKey(payload: string | null | undefined): string | null {
  if (!payload) return null;
  try {
    const parts = payload.split(":");
    if (parts.length !== 3) return null;
    const [ivHex, tagHex, encHex] = parts;
    const decipher = crypto.createDecipheriv(
      ALGO,
      getSecretKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export function maskApiKey(plainText: string | null | undefined): string {
  if (!plainText) return "";
  if (plainText.length <= 8) return "••••••••";
  return `${plainText.slice(0, 4)}••••${plainText.slice(-4)}`;
}

/**
 * Validates a user-provided OpenAI-compatible Base URL.
 * Allows https:// endpoints and local loopback (Ollama / LM Studio / vLLM),
 * while blocking cloud metadata IPs and non-HTTP schemes.
 */
export function validateLlmBaseUrl(rawUrl: string): {
  ok: boolean;
  normalized?: string;
  error?: string;
} {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return { ok: false, error: "Base URL is required" };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid Base URL format" };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "Base URL must use http:// or https://" };
  }
  const host = parsed.hostname.toLowerCase();
  const isLocalLoopback =
    host === "localhost" || host === "127.0.0.1" || host === "::1";

  // Block cloud metadata & link-local addresses
  if (
    host === "169.254.169.254" ||
    host.startsWith("169.254.") ||
    host === "metadata.google.internal" ||
    host.startsWith("fe80:") ||
    host.startsWith("fd")
  ) {
    return { ok: false, error: "Blocked metadata or link-local host" };
  }

  if (parsed.protocol === "http:" && !isLocalLoopback) {
    return {
      ok: false,
      error: "Non-local Base URLs must use https://",
    };
  }

  return { ok: true, normalized: trimmed };
}
