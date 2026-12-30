import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { AuthError, requireAuth } from "@/lib/auth-guards";
import { decryptApiKey, validateLlmBaseUrl } from "@/lib/ai-builder/crypto";
import {
  runBuiltInFallbackAgent,
  runCustomLlmAgent,
  type CustomLlmParams,
} from "@/lib/ai-builder/agent";

export async function POST(req: Request) {
  let authCtx: Awaited<ReturnType<typeof requireAuth>>;
  try {
    authCtx = await requireAuth();
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 401;
    return NextResponse.json({ error: "Unauthorized" }, { status });
  }

  let body: {
    mode?: "page" | "section" | "copy";
    prompt?: string;
    currentText?: string;
    answers?: Record<string, string>;
    skipFollowup?: boolean;
    subAccountId?: string;
    existingSections?: { id: string; name: string; type: string | null }[];
    // Optional one-off override if user tests without saving
    customConfig?: {
      baseUrl?: string;
      model?: string;
      apiKey?: string;
      temperature?: number;
    };
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mode = body.mode || "section";
  const prompt = (body.prompt || "").trim();

  if (mode === "copy") {
    const base = (
      body.currentText ||
      prompt ||
      "Launch faster with Projex"
    ).trim();
    const improved = `${base.replace(/\.$/, "")} — designed for clarity, speed, and measurable results.`;
    return NextResponse.json({ mode: "copy", text: improved });
  }

  // Load user's saved BYOK LLM configuration (if any)
  let customLlm: CustomLlmParams | null = null;
  if (authCtx.dbUser) {
    const saved = await db.aiProviderConfig.findUnique({
      where: { userId: authCtx.dbUser.id },
    });
    const baseUrlRaw = body.customConfig?.baseUrl?.trim() || saved?.baseUrl;
    const model = body.customConfig?.model?.trim() || saved?.model;
    const apiKey =
      body.customConfig?.apiKey?.trim() ||
      decryptApiKey(saved?.apiKeyEnc) ||
      "";
    const temperature =
      typeof body.customConfig?.temperature === "number"
        ? body.customConfig.temperature
        : saved?.temperature ?? 0.4;

    if (baseUrlRaw && model) {
      const check = validateLlmBaseUrl(baseUrlRaw);
      const isLocal =
        check.ok &&
        check.normalized &&
        /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])/i.test(check.normalized);
      if (check.ok && check.normalized && (apiKey || isLocal)) {
        customLlm = {
          baseUrl: check.normalized,
          model,
          apiKey,
          temperature,
        };
      }
    }
  }

  // Load available automations in the subaccount so the AI can wire triggers to real workflows
  let availableAutomations: { id: string; name: string }[] = [];
  if (body.subAccountId) {
    try {
      availableAutomations = await db.automation.findMany({
        where: { subAccountId: body.subAccountId, published: true },
        select: { id: true, name: true },
        take: 10,
      });
    } catch {
      availableAutomations = [];
    }
  }

  const agentInput = {
    prompt,
    mode: mode === "page" ? ("page" as const) : ("section" as const),
    answers: body.answers,
    skipFollowup: Boolean(body.skipFollowup),
    existingSections: body.existingSections || [],
    availableAutomations,
    customLlm,
  };

  try {
    if (customLlm) {
      const result = await runCustomLlmAgent(agentInput, customLlm);
      return NextResponse.json(result);
    }
    const result = runBuiltInFallbackAgent(agentInput);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI generation failed";
    return NextResponse.json(
      {
        error: message,
        hint: "Check your Custom LLM Base URL, Model name, and API Key in the LLM Settings tab.",
      },
      { status: 502 }
    );
  }
}
