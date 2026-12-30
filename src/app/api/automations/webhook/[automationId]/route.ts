import { db } from "@/lib/db";
import { executeAutomation } from "@/lib/automations/engine";
import { StoredWorkflowNode } from "@/lib/automations/types";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  context: { params: Promise<{ automationId: string }> }
) {
  const { automationId } = await context.params;
  const automation = await db.automation.findUnique({
    where: { id: automationId },
    select: { id: true, name: true, published: true, triggerType: true },
  });

  if (!automation) {
    return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    automationId: automation.id,
    name: automation.name,
    published: automation.published,
    triggerType: automation.triggerType,
    hint: "Send a POST request with a JSON body to trigger this workflow.",
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ automationId: string }> }
) {
  const { automationId } = await context.params;

  const automation = await db.automation.findUnique({
    where: { id: automationId },
  });

  if (!automation) {
    return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  }

  if (!automation.published) {
    return NextResponse.json(
      { error: "Workflow is paused. Activate it in Projex to accept webhooks." },
      { status: 409 }
    );
  }

  // Optional secret check if configured on the Incoming Webhook trigger node
  try {
    const nodes: StoredWorkflowNode[] = JSON.parse(automation.nodes || "[]");
    const webhookNode = nodes.find((n) => n.data.kind === "trigger_webhook");
    const expectedSecret = webhookNode?.data?.config?.secretHeader?.trim();
    if (expectedSecret) {
      const provided =
        req.headers.get("x-projex-secret") ||
        req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
      if (provided !== expectedSecret) {
        return NextResponse.json(
          { error: "Invalid webhook secret header" },
          { status: 401 }
        );
      }
    }
  } catch {
    // ignore parse errors
  }

  let payload: Record<string, any> = {};
  try {
    payload = await req.json();
  } catch {
    payload = {};
  }

  const execution = await executeAutomation({
    automationId: automation.id,
    triggerPayload: {
      ...payload,
      _receivedAt: new Date().toISOString(),
    },
  });

  return NextResponse.json(
    {
      ok: execution.status === "SUCCESS",
      executionId: execution.id,
      status: execution.status,
      durationMs: execution.durationMs,
      steps: execution.steps.length,
      error: execution.error,
    },
    { status: execution.status === "SUCCESS" ? 200 : 500 }
  );
}
