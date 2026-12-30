import { db } from "@/lib/db";
import dns from "dns/promises";
import net from "net";
import {
  ConditionOperator,
  ExpressionScope,
  evaluateCondition,
  interpolateTemplate,
} from "./expressions";
import { NODE_REGISTRY } from "./node-registry";
import {
  AutomationExecutionSummary,
  NodeStepLog,
  StoredWorkflowEdge,
  StoredWorkflowNode,
} from "./types";

const MAX_STEPS = 40;

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  if (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("::ffff:127.") ||
    lower.startsWith("::ffff:10.") ||
    lower.startsWith("::ffff:169.254.") ||
    lower.startsWith("::ffff:192.168.")
  ) {
    return true;
  }
  return false;
}

async function assertSafeOutboundUrl(
  rawUrl: string,
  allowedHosts?: string[]
): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL format.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are permitted.");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("Blocked outbound request to internal/local hostname.");
  }
  if (allowedHosts && !allowedHosts.some((h) => host === h || host.endsWith(`.${h}`))) {
    throw new Error(`Webhook host "${host}" is not an allowed Slack/Discord host.`);
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error("Blocked outbound request to private/loopback IP.");
    }
    return parsed;
  }
  try {
    const records = await dns.lookup(host, { all: true });
    for (const rec of records) {
      if (isPrivateIp(rec.address)) {
        throw new Error("Blocked outbound request resolving to a private/loopback IP.");
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Blocked")) throw err;
    // Allow DNS failure to surface cleanly during fetch
  }
  return parsed;
}

async function executeSingleNode(
  node: StoredWorkflowNode,
  scope: ExpressionScope,
  dryRun = false
): Promise<{ output: Record<string, any>; branchTaken?: "true" | "false" }> {
  const { kind, config = {} } = node.data;
  const subAccountId = scope.workspace.subAccountId;

  switch (kind) {
    case "trigger_contact_form":
    case "trigger_stripe_checkout":
    case "trigger_ticket_moved":
    case "trigger_webhook":
    case "trigger_manual":
    case "trigger_schedule":
      return { output: { ...scope.trigger } };

    case "logic_loop": {
      const raw = interpolateTemplate(String(config.itemsExpr || "[]"), scope);
      let items: unknown[] = [];
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = raw ? raw.split(",").map((s) => s.trim()).filter(Boolean) : [];
      }
      const max = Math.min(50, Math.max(1, Number(config.maxIterations) || 20));
      return { output: { items: items.slice(0, max), count: Math.min(items.length, max) } };
    }

    case "int_send_email": {
      const to = interpolateTemplate(String(config.to || ""), scope).trim();
      const subject = interpolateTemplate(String(config.subject || "Notification"), scope).trim();
      const body = interpolateTemplate(String(config.body || ""), scope).trim();
      if (!to) throw new Error("Email recipient is empty.");
      if (dryRun || !process.env.RESEND_API_KEY) {
        return { output: { to, subject, body, simulated: true } };
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "notifications@projex.app",
          to,
          subject,
          text: body,
        }),
      });
      if (!res.ok) throw new Error(`Email send failed (${res.status})`);
      return { output: { to, subject, sent: true } };
    }

    case "int_send_sms": {
      const to = interpolateTemplate(String(config.to || ""), scope).trim();
      const message = interpolateTemplate(String(config.message || ""), scope).trim();
      if (!to) throw new Error("SMS recipient phone is empty.");
      return { output: { to, message, simulated: dryRun || !process.env.TWILIO_ACCOUNT_SID } };
    }

    case "logic_if": {
      const result = evaluateCondition(
        String(config.left ?? ""),
        (config.operator as ConditionOperator) || "equals",
        String(config.right ?? ""),
        scope
      );
      return {
        output: {
          passed: result.passed,
          leftValue: result.leftValue,
          rightValue: result.rightValue,
          operator: config.operator || "equals",
        },
        branchTaken: result.passed ? "true" : "false",
      };
    }

    case "logic_transform": {
      const fields: { key: string; value: string }[] = Array.isArray(
        config.fields
      )
        ? config.fields
        : [];
      const output: Record<string, any> = {};
      for (const f of fields) {
        if (!f?.key?.trim()) continue;
        output[f.key.trim()] = interpolateTemplate(String(f.value ?? ""), scope);
      }
      return { output };
    }

    case "logic_delay": {
      const rawSec = Number(config.seconds ?? 1);
      const clampedSec = Math.min(10, Math.max(0.1, Number.isFinite(rawSec) ? rawSec : 1));
      if (!dryRun) {
        await new Promise((r) => setTimeout(r, clampedSec * 1000));
      }
      return { output: { delayedSeconds: clampedSec, simulated: dryRun } };
    }

    case "crm_upsert_contact": {
      const name = interpolateTemplate(
        String(config.name || "{{trigger.name || 'New Lead'}}"),
        scope
      ).trim();
      const email = interpolateTemplate(
        String(config.email || "{{trigger.email}}"),
        scope
      ).trim();

      if (!email) {
        throw new Error("Contact email is empty after resolving expressions.");
      }

      if (dryRun) {
        return {
          output: {
            contactId: "dry-run-contact",
            name: name || email.split("@")[0],
            email,
            simulated: true,
          },
        };
      }

      const existing = await db.contact.findFirst({
        where: { subAccountId, email },
      });

      const contact = existing
        ? await db.contact.update({
            where: { id: existing.id },
            data: { name: name || existing.name },
          })
        : await db.contact.create({
            data: {
              name: name || email.split("@")[0],
              email,
              subAccountId,
            },
          });

      return {
        output: {
          contactId: contact.id,
          name: contact.name,
          email: contact.email,
          created: !existing,
        },
      };
    }

    case "crm_create_ticket": {
      let laneId = String(config.laneId || "").trim();

      if (!laneId) {
        // Fallback to the first lane of the first pipeline in this subaccount
        const firstPipeline = await db.pipeline.findFirst({
          where: { subAccountId },
          include: { Lane: { orderBy: { order: "asc" }, take: 1 } },
        });
        laneId = firstPipeline?.Lane?.[0]?.id || "";
      }

      if (!laneId) {
        throw new Error(
          "No target pipeline lane configured (and sub-account has no lanes yet)."
        );
      }

      // Verify lane belongs to this subaccount
      const laneCheck = await db.lane.findFirst({
        where: { id: laneId, Pipeline: { subAccountId } },
        select: { id: true },
      });
      if (!laneCheck) {
        throw new Error("Target lane does not belong to this subaccount.");
      }

      // Verify optional tag belongs to this subaccount
      let safeTagId: string | undefined;
      if (config.tagId) {
        const tagCheck = await db.tag.findFirst({
          where: { id: String(config.tagId), subAccountId },
          select: { id: true },
        });
        if (!tagCheck) {
          throw new Error("Configured tag does not belong to this subaccount.");
        }
        safeTagId = tagCheck.id;
      }

      const title = interpolateTemplate(
        String(config.title || "New Deal"),
        scope
      ).trim();
      const valueStr = interpolateTemplate(String(config.value ?? "0"), scope);
      const numericValue = parseFloat(valueStr.replace(/[^0-9.-]/g, ""));
      const description = interpolateTemplate(
        String(config.description || ""),
        scope
      ).trim();

      if (dryRun) {
        return {
          output: {
            ticketId: "dry-run-ticket",
            name: title || "Automated Deal",
            laneId,
            value: Number.isFinite(numericValue) ? numericValue : 0,
            simulated: true,
          },
        };
      }

      // Auto-link a contact if one was created/found earlier or matches trigger email
      let customerId: string | undefined;
      for (const n of Object.values(scope.nodes)) {
        if (n.output?.contactId) {
          customerId = String(n.output.contactId);
          break;
        }
      }
      if (!customerId && scope.trigger?.email) {
        const found = await db.contact.findFirst({
          where: { subAccountId, email: String(scope.trigger.email) },
        });
        if (found) customerId = found.id;
      }

      const currentCount = await db.ticket.count({ where: { laneId } });
      const ticket = await db.ticket.create({
        data: {
          name: title || "Automated Deal",
          laneId,
          order: currentCount,
          value: Number.isFinite(numericValue) ? numericValue : 0,
          description: description || null,
          ...(customerId ? { customerId } : {}),
          ...(safeTagId ? { Tags: { connect: [{ id: safeTagId }] } } : {}),
        },
      });

      return {
        output: {
          ticketId: ticket.id,
          name: ticket.name,
          laneId: ticket.laneId,
          value: Number(ticket.value || 0),
          customerId: ticket.customerId,
        },
      };
    }

    case "crm_move_ticket": {
      const ticketId = interpolateTemplate(
        String(config.ticketId || ""),
        scope
      ).trim();
      const targetLaneId = String(config.targetLaneId || "").trim();

      if (!ticketId || !targetLaneId) {
        throw new Error("Both Ticket ID and Target Lane are required.");
      }

      // Scope both ticket and target lane to this subaccount
      const [ownedTicket, ownedLane] = await Promise.all([
        db.ticket.findFirst({
          where: { id: ticketId, Lane: { Pipeline: { subAccountId } } },
          select: { id: true },
        }),
        db.lane.findFirst({
          where: { id: targetLaneId, Pipeline: { subAccountId } },
          select: { id: true },
        }),
      ]);

      if (!ownedTicket || !ownedLane) {
        throw new Error("Ticket or target lane does not belong to this subaccount.");
      }

      if (dryRun) {
        return { output: { ticketId, laneId: targetLaneId, moved: true, simulated: true } };
      }

      const updated = await db.ticket.update({
        where: { id: ticketId },
        data: { laneId: targetLaneId },
      });

      return {
        output: {
          ticketId: updated.id,
          laneId: updated.laneId,
          moved: true,
        },
      };
    }

    case "crm_notify": {
      const message = interpolateTemplate(
        String(config.message || "Automation executed"),
        scope
      ).trim();

      if (dryRun) {
        return { output: { message, simulated: true } };
      }

      const subaccount = await db.subAccount.findUnique({
        where: { id: subAccountId },
        select: { agencyId: true },
      });
      if (!subaccount) {
        throw new Error("Sub-account not found.");
      }

      // Find an owner/member to attach the notification to
      const member = await db.user.findFirst({
        where: { agencyId: subaccount.agencyId },
        select: { id: true, name: true },
      });

      if (member) {
        const notif = await db.notification.create({
          data: {
            notification: `⚡ ${scope.workspace.automationName} | ${message}`,
            agencyId: subaccount.agencyId,
            subAccountId,
            userId: member.id,
          },
        });
        return { output: { notificationId: notif.id, message } };
      }

      return { output: { message, persisted: false } };
    }

    case "int_http_request": {
      const method = String(config.method || "POST").toUpperCase();
      const url = interpolateTemplate(String(config.url || ""), scope).trim();
      await assertSafeOutboundUrl(url);

      if (dryRun) {
        return { output: { method, url, simulated: true } };
      }

      let headers: Record<string, string> = {};
      if (config.headersJson) {
        try {
          headers = JSON.parse(
            interpolateTemplate(String(config.headersJson), scope)
          );
        } catch {
          throw new Error("Invalid JSON in HTTP Headers.");
        }
      }

      const fetchInit: RequestInit = { method, headers };
      if (method !== "GET" && method !== "HEAD" && config.bodyJson) {
        fetchInit.body = interpolateTemplate(String(config.bodyJson), scope);
        if (!headers["Content-Type"] && !headers["content-type"]) {
          headers["Content-Type"] = "application/json";
        }
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch(url, {
          ...fetchInit,
          signal: controller.signal,
        });
        const text = await res.text();
        let parsedBody: any = text;
        try {
          parsedBody = JSON.parse(text);
        } catch {
          // keep text
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
        }
        return {
          output: {
            status: res.status,
            ok: res.ok,
            body: parsedBody,
          },
        };
      } finally {
        clearTimeout(timeout);
      }
    }

    case "int_slack_discord": {
      const webhookUrl = interpolateTemplate(
        String(config.webhookUrl || ""),
        scope
      ).trim();
      const message = interpolateTemplate(
        String(config.message || "Projex automation event"),
        scope
      ).trim();
      const provider = config.provider === "discord" ? "discord" : "slack";

      await assertSafeOutboundUrl(webhookUrl, [
        "hooks.slack.com",
        "discord.com",
        "discordapp.com",
      ]);

      if (dryRun) {
        return { output: { provider, sent: false, simulated: true, message } };
      }

      const payload =
        provider === "discord" ? { content: message } : { text: message };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`${provider} webhook failed (${res.status}): ${errText.slice(0, 160)}`);
        }

        return { output: { provider, sent: true, status: res.status, message } };
      } finally {
        clearTimeout(timeout);
      }
    }

    default:
      return { output: { ok: true } };
  }
}

export async function executeAutomation({
  automationId,
  triggerPayload = {},
  overrideNodes,
  overrideEdges,
  dryRun = false,
}: {
  automationId: string;
  triggerPayload?: Record<string, any>;
  overrideNodes?: StoredWorkflowNode[];
  overrideEdges?: StoredWorkflowEdge[];
  dryRun?: boolean;
}): Promise<AutomationExecutionSummary> {
  const startedAt = Date.now();

  const automation = await db.automation.findUnique({
    where: { id: automationId },
  });

  if (!automation) {
    throw new Error("Automation not found");
  }

  let nodes: StoredWorkflowNode[] = overrideNodes || [];
  let edges: StoredWorkflowEdge[] = overrideEdges || [];

  if (!overrideNodes) {
    try {
      nodes = JSON.parse(automation.nodes || "[]");
    } catch {
      nodes = [];
    }
  }
  if (!overrideEdges) {
    try {
      edges = JSON.parse(automation.edges || "[]");
    } catch {
      edges = [];
    }
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const startNode =
    nodes.find((n) => NODE_REGISTRY[n.data.kind]?.category === "trigger") ||
    nodes[0];

  const steps: NodeStepLog[] = [];
  let overallStatus: "SUCCESS" | "ERROR" = "SUCCESS";
  let overallError: string | null = null;

  const scope: ExpressionScope = {
    trigger: triggerPayload,
    nodes: {},
    workspace: {
      subAccountId: automation.subAccountId,
      automationId: automation.id,
      automationName: automation.name,
    },
  };

  if (startNode) {
    const queue: string[] = [startNode.id];
    const visited = new Set<string>();
    const skippedTargets = new Set<string>();

    while (queue.length > 0 && steps.length < MAX_STEPS) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      const node = nodeMap.get(currentId);
      if (!node) continue;

      const nodeStart = Date.now();
      const inputSnapshot = {
        trigger: scope.trigger,
        config: node.data.config || {},
      };

      try {
        const { output, branchTaken } = await executeSingleNode(node, scope, dryRun);
        const durationMs = Date.now() - nodeStart;
        scope.nodes[node.id] = { output };

        steps.push({
          nodeId: node.id,
          nodeLabel: node.data.label,
          kind: node.data.kind,
          status: "success",
          durationMs,
          input: inputSnapshot,
          output,
          branchTaken,
        });

        // Follow outgoing edges
        const outgoing = edges.filter((e) => e.source === node.id);
        for (const edge of outgoing) {
          if (node.data.kind === "logic_if" && branchTaken) {
            const handle = edge.sourceHandle || "true";
            if (handle === branchTaken) {
              queue.push(edge.target);
            } else {
              skippedTargets.add(edge.target);
            }
          } else {
            queue.push(edge.target);
          }
        }
      } catch (err) {
        const durationMs = Date.now() - nodeStart;
        const msg = err instanceof Error ? err.message : "Node execution failed";
        overallStatus = "ERROR";
        overallError = `${node.data.label}: ${msg}`;

        steps.push({
          nodeId: node.id,
          nodeLabel: node.data.label,
          kind: node.data.kind,
          status: "error",
          durationMs,
          input: inputSnapshot,
          output: {},
          error: msg,
        });
        break;
      }
    }

    // Mark untouched branch nodes as skipped for visual clarity in debugger
    for (const targetId of skippedTargets) {
      if (visited.has(targetId)) continue;
      const skippedNode = nodeMap.get(targetId);
      if (!skippedNode) continue;
      steps.push({
        nodeId: skippedNode.id,
        nodeLabel: skippedNode.data.label,
        kind: skippedNode.data.kind,
        status: "skipped",
        durationMs: 0,
        input: {},
        output: { reason: "Branch condition was not matched" },
      });
    }
  }

  const totalDurationMs = Date.now() - startedAt;

  const saved = await db.automationExecution.create({
    data: {
      automationId: automation.id,
      subAccountId: automation.subAccountId,
      status: overallStatus,
      triggerType: automation.triggerType || "MANUAL",
      triggerPayload: JSON.stringify(triggerPayload),
      steps: JSON.stringify(steps),
      durationMs: totalDurationMs,
      error: overallError,
    },
  });

  return {
    id: saved.id,
    automationId: saved.automationId,
    automationName: automation.name,
    status: overallStatus,
    triggerType: saved.triggerType,
    triggerPayload,
    steps,
    durationMs: totalDurationMs,
    error: overallError,
    createdAt: saved.createdAt.toISOString(),
  };
}

/**
 * Fires all published automations matching a triggerType for a sub-account.
 * Runs safely without throwing into caller UX flows.
 */
export async function fireAutomationsForTrigger({
  subAccountId,
  triggerType,
  payload,
}: {
  subAccountId: string;
  triggerType: "CONTACT_FORM" | "STRIPE_CHECKOUT" | "TICKET_MOVED" | "WEBHOOK";
  payload: Record<string, any>;
}) {
  try {
    const automations = await db.automation.findMany({
      where: {
        subAccountId,
        published: true,
        triggerType,
      },
      select: { id: true },
    });

    await Promise.allSettled(
      automations.map((auto) =>
        executeAutomation({
          automationId: auto.id,
          triggerPayload: payload,
        })
      )
    );
  } catch (err) {
    console.error("🔴 fireAutomationsForTrigger error:", err);
  }
}
