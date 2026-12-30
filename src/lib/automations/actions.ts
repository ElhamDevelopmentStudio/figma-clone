"use server";

import { db } from "@/lib/db";
import { requireAutomationAccess, requireSubAccountAccess } from "@/lib/auth-guards";
import { revalidatePath } from "next/cache";
import { executeAutomation, fireAutomationsForTrigger } from "./engine";
import {
  NODE_REGISTRY,
  WORKFLOW_TEMPLATES,
  detectTriggerTypeFromNodes,
} from "./node-registry";
import {
  AutomationExecutionSummary,
  StoredWorkflowEdge,
  StoredWorkflowNode,
  WorkspaceResources,
} from "./types";

export async function getSubaccountAutomations(subAccountId: string) {
  await requireSubAccountAccess(subAccountId);
  const automations = await db.automation.findMany({
    where: { subAccountId },
    orderBy: { updatedAt: "desc" },
    include: {
      Executions: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      _count: {
        select: { Executions: true },
      },
    },
  });

  return automations.map((a) => {
    let nodes: StoredWorkflowNode[] = [];
    try {
      nodes = JSON.parse(a.nodes || "[]");
    } catch {
      nodes = [];
    }
    const lastExec = a.Executions[0] || null;
    return {
      id: a.id,
      name: a.name,
      description: a.description || "",
      triggerType: a.triggerType || "MANUAL",
      published: a.published,
      nodeCount: nodes.length,
      nodeKinds: nodes.map((n) => n.data.kind),
      executionCount: a._count.Executions,
      lastExecution: lastExec
        ? {
            id: lastExec.id,
            status: lastExec.status as "SUCCESS" | "ERROR" | "RUNNING",
            durationMs: lastExec.durationMs,
            createdAt: lastExec.createdAt.toISOString(),
          }
        : null,
      updatedAt: a.updatedAt.toISOString(),
      createdAt: a.createdAt.toISOString(),
    };
  });
}

export async function getAutomationById(automationId: string) {
  await requireAutomationAccess(automationId);
  const automation = await db.automation.findUnique({
    where: { id: automationId },
    include: {
      Executions: {
        orderBy: { createdAt: "desc" },
        take: 25,
      },
    },
  });

  if (!automation) return null;

  let nodes: StoredWorkflowNode[] = [];
  let edges: StoredWorkflowEdge[] = [];
  try {
    nodes = JSON.parse(automation.nodes || "[]");
  } catch {
    nodes = [];
  }
  try {
    edges = JSON.parse(automation.edges || "[]");
  } catch {
    edges = [];
  }

  const executions: AutomationExecutionSummary[] = automation.Executions.map(
    (e) => ({
      id: e.id,
      automationId: e.automationId,
      automationName: automation.name,
      status: e.status as "SUCCESS" | "ERROR" | "RUNNING",
      triggerType: e.triggerType,
      triggerPayload: safeJson(e.triggerPayload, {}),
      steps: safeJson(e.steps, []),
      durationMs: e.durationMs,
      error: e.error,
      createdAt: e.createdAt.toISOString(),
    })
  );

  return {
    id: automation.id,
    name: automation.name,
    description: automation.description || "",
    subAccountId: automation.subAccountId,
    triggerType: automation.triggerType || "MANUAL",
    published: automation.published,
    nodes,
    edges,
    executions,
    updatedAt: automation.updatedAt.toISOString(),
  };
}

export async function getSubaccountExecutions(
  subAccountId: string,
  limit = 40
): Promise<AutomationExecutionSummary[]> {
  await requireSubAccountAccess(subAccountId);
  const rows = await db.automationExecution.findMany({
    where: { subAccountId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      Automation: {
        select: { name: true },
      },
    },
  });

  return rows.map((e) => ({
    id: e.id,
    automationId: e.automationId,
    automationName: e.Automation.name,
    status: e.status as "SUCCESS" | "ERROR" | "RUNNING",
    triggerType: e.triggerType,
    triggerPayload: safeJson(e.triggerPayload, {}),
    steps: safeJson(e.steps, []),
    durationMs: e.durationMs,
    error: e.error,
    createdAt: e.createdAt.toISOString(),
  }));
}

export async function getWorkspaceResourcesForAutomations(
  subAccountId: string
): Promise<WorkspaceResources> {
  await requireSubAccountAccess(subAccountId);
  const [pipelines, tags] = await Promise.all([
    db.pipeline.findMany({
      where: { subAccountId },
      select: {
        id: true,
        name: true,
        Lane: {
          orderBy: { order: "asc" },
          select: { id: true, name: true },
        },
      },
    }),
    db.tag.findMany({
      where: { subAccountId },
      select: { id: true, name: true, color: true },
    }),
  ]);

  return { pipelines, tags };
}

export async function createAutomation({
  subAccountId,
  name,
  description,
  templateId,
}: {
  subAccountId: string;
  name?: string;
  description?: string;
  templateId?: string;
}) {
  await requireSubAccountAccess(subAccountId);
  const template = templateId
    ? WORKFLOW_TEMPLATES.find((t) => t.id === templateId)
    : undefined;

  const defaultNodes: StoredWorkflowNode[] = template
    ? template.nodes
    : [
        {
          id: "n-trigger",
          type: "workflowNode",
          position: { x: 100, y: 180 },
          data: {
            kind: "trigger_contact_form",
            label: "Funnel Form Submitted",
            config: { ...NODE_REGISTRY.trigger_contact_form.defaultConfig },
          },
        },
        {
          id: "n-notify",
          type: "workflowNode",
          position: { x: 430, y: 180 },
          data: {
            kind: "crm_notify",
            label: "Workspace Notification",
            config: { ...NODE_REGISTRY.crm_notify.defaultConfig },
          },
        },
      ];

  const defaultEdges: StoredWorkflowEdge[] = template
    ? template.edges
    : [
        {
          id: "e-1",
          source: "n-trigger",
          target: "n-notify",
          type: "workflowEdge",
        },
      ];

  const created = await db.automation.create({
    data: {
      subAccountId,
      name: name?.trim() || template?.name || "Untitled Workflow",
      description:
        description?.trim() ||
        template?.description ||
        "Automated workflow in Projex.",
      triggerType: detectTriggerTypeFromNodes(defaultNodes),
      published: false,
      nodes: JSON.stringify(defaultNodes),
      edges: JSON.stringify(defaultEdges),
    },
  });

  revalidatePath(`/subaccount/${subAccountId}/automations`);
  return { id: created.id };
}

export async function saveAutomationGraph({
  automationId,
  subAccountId,
  name,
  description,
  nodes,
  edges,
  published,
}: {
  automationId: string;
  subAccountId: string;
  name: string;
  description?: string;
  nodes: StoredWorkflowNode[];
  edges: StoredWorkflowEdge[];
  published?: boolean;
}) {
  await requireSubAccountAccess(subAccountId);
  await requireAutomationAccess(automationId);
  // Strip transient runtime status fields before persisting
  const cleanNodes: StoredWorkflowNode[] = nodes.map((n) => ({
    id: n.id,
    type: "workflowNode",
    position: n.position,
    data: {
      kind: n.data.kind,
      label: n.data.label,
      subtitle: n.data.subtitle,
      config: n.data.config || {},
    },
  }));

  const cleanEdges: StoredWorkflowEdge[] = edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle ?? null,
    targetHandle: e.targetHandle ?? null,
    type: "workflowEdge",
    label: e.label,
  }));

  const triggerType = detectTriggerTypeFromNodes(cleanNodes);

  await db.automation.update({
    where: { id: automationId },
    data: {
      name: name.trim() || "Untitled Workflow",
      ...(description !== undefined ? { description } : {}),
      triggerType,
      nodes: JSON.stringify(cleanNodes),
      edges: JSON.stringify(cleanEdges),
      ...(published !== undefined ? { published } : {}),
    },
  });

  revalidatePath(`/subaccount/${subAccountId}/automations`);
  revalidatePath(`/subaccount/${subAccountId}/automations/${automationId}`);
  return { saved: true, triggerType };
}

export async function toggleAutomationPublished(
  automationId: string,
  subAccountId: string,
  published: boolean
) {
  await requireSubAccountAccess(subAccountId);
  await requireAutomationAccess(automationId);
  await db.automation.update({
    where: { id: automationId },
    data: { published },
  });
  revalidatePath(`/subaccount/${subAccountId}/automations`);
  revalidatePath(`/subaccount/${subAccountId}/automations/${automationId}`);
  return { published };
}

export async function deleteAutomation(
  automationId: string,
  subAccountId: string
) {
  await requireSubAccountAccess(subAccountId);
  await requireAutomationAccess(automationId);
  await db.automation.delete({ where: { id: automationId } });
  revalidatePath(`/subaccount/${subAccountId}/automations`);
  return { deleted: true };
}

export async function duplicateAutomation(
  automationId: string,
  subAccountId: string
) {
  await requireSubAccountAccess(subAccountId);
  await requireAutomationAccess(automationId);
  const existing = await db.automation.findUnique({
    where: { id: automationId },
  });
  if (!existing) throw new Error("Workflow not found");

  const copy = await db.automation.create({
    data: {
      subAccountId,
      name: `${existing.name} (Copy)`,
      description: existing.description,
      triggerType: existing.triggerType,
      published: false,
      nodes: existing.nodes,
      edges: existing.edges,
    },
  });

  revalidatePath(`/subaccount/${subAccountId}/automations`);
  return { id: copy.id };
}

export async function runAutomationTest({
  automationId,
  subAccountId,
  triggerPayload,
  nodes,
  edges,
}: {
  automationId: string;
  subAccountId: string;
  triggerPayload: Record<string, any>;
  nodes?: StoredWorkflowNode[];
  edges?: StoredWorkflowEdge[];
  dryRun?: boolean;
}) {
  await requireSubAccountAccess(subAccountId);
  await requireAutomationAccess(automationId);
  const result = await executeAutomation({
    automationId,
    triggerPayload,
    overrideNodes: nodes,
    overrideEdges: edges,
    dryRun,
  });

  revalidatePath(`/subaccount/${subAccountId}/automations`);
  revalidatePath(`/subaccount/${subAccountId}/automations/${automationId}`);
  return result;
}

export async function replayAutomationExecution({
  executionId,
  subAccountId,
}: {
  executionId: string;
  subAccountId: string;
}) {
  await requireSubAccountAccess(subAccountId);
  const exec = await db.automationExecution.findUnique({
    where: { id: executionId },
  });
  if (!exec || exec.subAccountId !== subAccountId) {
    throw new Error("Execution not found");
  }
  const triggerPayload = safeJson<Record<string, any>>(exec.triggerPayload, {});
  const result = await executeAutomation({
    automationId: exec.automationId,
    triggerPayload,
  });
  revalidatePath(`/subaccount/${subAccountId}/automations`);
  return result;
}

export async function triggerSubaccountAutomationsAction({
  subAccountId,
  triggerType,
  payload,
}: {
  subAccountId: string;
  triggerType: "CONTACT_FORM" | "STRIPE_CHECKOUT" | "TICKET_MOVED" | "WEBHOOK";
  payload: Record<string, any>;
}) {
  if (triggerType !== "CONTACT_FORM") {
    await requireSubAccountAccess(subAccountId);
  }
  await fireAutomationsForTrigger({ subAccountId, triggerType, payload });
}

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
