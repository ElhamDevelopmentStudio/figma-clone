import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { AuthError, requireDbUser } from "@/lib/auth-guards";
import {
  decryptApiKey,
  encryptApiKey,
  maskApiKey,
  validateLlmBaseUrl,
} from "@/lib/ai-builder/crypto";

export async function GET() {
  try {
    const { dbUser } = await requireDbUser();
    const cfg = await db.aiProviderConfig.findUnique({
      where: { userId: dbUser.id },
    });

    if (!cfg) {
      return NextResponse.json({
        configured: false,
        provider: "custom",
        baseUrl: "https://api.openai.com/v1",
        model: "gpt-4o-mini",
        temperature: 0.4,
        hasApiKey: false,
        maskedApiKey: "",
      });
    }

    const plainKey = decryptApiKey(cfg.apiKeyEnc);
    return NextResponse.json({
      configured: Boolean(cfg.baseUrl && cfg.model && plainKey),
      provider: cfg.provider,
      baseUrl: cfg.baseUrl,
      model: cfg.model,
      temperature: cfg.temperature,
      hasApiKey: Boolean(plainKey),
      maskedApiKey: maskApiKey(plainKey),
    });
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 401;
    return NextResponse.json({ error: "Unauthorized" }, { status });
  }
}

export async function PUT(req: Request) {
  try {
    const { dbUser } = await requireDbUser();
    const body = (await req.json()) as {
      provider?: string;
      baseUrl?: string;
      model?: string;
      apiKey?: string;
      temperature?: number;
      clearApiKey?: boolean;
    };

    const urlCheck = validateLlmBaseUrl(
      body.baseUrl || "https://api.openai.com/v1"
    );
    if (!urlCheck.ok || !urlCheck.normalized) {
      return NextResponse.json(
        { error: urlCheck.error || "Invalid Base URL" },
        { status: 400 }
      );
    }

    const model = (body.model || "").trim();
    if (!model) {
      return NextResponse.json(
        { error: "Model name is required" },
        { status: 400 }
      );
    }

    const temperature =
      typeof body.temperature === "number" &&
      body.temperature >= 0 &&
      body.temperature <= 1.5
        ? body.temperature
        : 0.4;

    const existing = await db.aiProviderConfig.findUnique({
      where: { userId: dbUser.id },
    });

    let apiKeyEnc = existing?.apiKeyEnc ?? null;
    if (body.clearApiKey) {
      apiKeyEnc = null;
    } else if (typeof body.apiKey === "string" && body.apiKey.trim()) {
      apiKeyEnc = encryptApiKey(body.apiKey.trim());
    }

    const saved = await db.aiProviderConfig.upsert({
      where: { userId: dbUser.id },
      create: {
        userId: dbUser.id,
        provider: (body.provider || "custom").slice(0, 40),
        baseUrl: urlCheck.normalized,
        model: model.slice(0, 120),
        apiKeyEnc,
        temperature,
      },
      update: {
        provider: (body.provider || existing?.provider || "custom").slice(0, 40),
        baseUrl: urlCheck.normalized,
        model: model.slice(0, 120),
        apiKeyEnc,
        temperature,
      },
    });

    const plainKey = decryptApiKey(saved.apiKeyEnc);
    return NextResponse.json({
      configured: Boolean(saved.baseUrl && saved.model && plainKey),
      provider: saved.provider,
      baseUrl: saved.baseUrl,
      model: saved.model,
      temperature: saved.temperature,
      hasApiKey: Boolean(plainKey),
      maskedApiKey: maskApiKey(plainKey),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Failed to save AI configuration" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  // Connection test against user's configured or supplied OpenAI-compatible endpoint
  try {
    const { dbUser } = await requireDbUser();
    const body = (await req.json().catch(() => ({}))) as {
      baseUrl?: string;
      model?: string;
      apiKey?: string;
    };

    const existing = await db.aiProviderConfig.findUnique({
      where: { userId: dbUser.id },
    });

    const baseUrlRaw = body.baseUrl?.trim() || existing?.baseUrl || "";
    const model = body.model?.trim() || existing?.model || "";
    const apiKey =
      body.apiKey?.trim() || decryptApiKey(existing?.apiKeyEnc) || "";

    const urlCheck = validateLlmBaseUrl(baseUrlRaw);
    if (!urlCheck.ok || !urlCheck.normalized) {
      return NextResponse.json(
        { ok: false, error: urlCheck.error || "Invalid Base URL" },
        { status: 400 }
      );
    }
    if (!model) {
      return NextResponse.json(
        { ok: false, error: "Model name is required" },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const res = await fetch(`${urlCheck.normalized}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: "Reply with OK." }],
          max_tokens: 8,
          temperature: 0,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return NextResponse.json(
          {
            ok: false,
            error: `Provider returned HTTP ${res.status}${text ? `: ${text.slice(0, 140)}` : ""}`,
          },
          { status: 200 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: `Connected to ${model} at ${urlCheck.normalized}`,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Connection timed out (12s)"
        : err instanceof Error
          ? err.message
          : "Connection failed";
    return NextResponse.json({ ok: false, error: msg }, { status: 200 });
  }
}

export async function DELETE() {
  try {
    const { dbUser } = await requireDbUser();
    await db.aiProviderConfig.deleteMany({
      where: { userId: dbUser.id },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 401;
    return NextResponse.json({ error: "Unauthorized" }, { status });
  }
}
