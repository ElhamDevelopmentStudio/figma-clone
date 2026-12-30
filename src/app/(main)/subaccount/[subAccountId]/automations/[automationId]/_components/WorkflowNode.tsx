"use client";

import React, { memo } from "react";
import { Handle, NodeProps, Position, useReactFlow } from "@xyflow/react";
import {
  ArrowRightLeft,
  Bell,
  Check,
  Clock,
  Copy,
  CreditCard,
  FileInput,
  GitBranch,
  Globe,
  Kanban,
  Loader2,
  MessageSquare,
  Play,
  Sliders,
  Trash2,
  UserPlus,
  Webhook,
  X,
  Zap,
} from "lucide-react";
import { CATEGORY_META, NODE_REGISTRY } from "@/lib/automations/node-registry";
import { WorkflowNodeData, WorkflowNodeKind } from "@/lib/automations/types";
import { cn } from "@/lib/utils";
import { v4 as uuid } from "uuid";

export function getNodeIcon(kind: WorkflowNodeKind) {
  switch (kind) {
    case "trigger_contact_form":
      return FileInput;
    case "trigger_stripe_checkout":
      return CreditCard;
    case "trigger_ticket_moved":
      return Kanban;
    case "trigger_webhook":
      return Webhook;
    case "trigger_manual":
      return Play;
    case "trigger_schedule":
      return Clock;
    case "logic_if":
      return GitBranch;
    case "logic_transform":
      return Sliders;
    case "logic_delay":
      return Clock;
    case "logic_loop":
      return ArrowRightLeft;
    case "crm_upsert_contact":
      return UserPlus;
    case "crm_create_ticket":
      return Kanban;
    case "crm_move_ticket":
      return ArrowRightLeft;
    case "crm_notify":
      return Bell;
    case "int_http_request":
      return Globe;
    case "int_slack_discord":
    case "int_send_email":
    case "int_send_sms":
      return MessageSquare;
    default:
      return Zap;
  }
}

function cleanExpr(raw: string): string {
  return raw
    .replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, inner) => {
      const part = inner.split("||")[0].trim().split(".").pop() || inner;
      return part;
    })
    .trim();
}

function NodePreviewBody({ data }: { data: WorkflowNodeData }) {
  const c = data.config || {};

  if (data.kind === "logic_if") {
    const opLabel: Record<string, string> = {
      equals: "=",
      not_equals: "≠",
      contains: "contains",
      not_contains: "!contains",
      greater_than: ">",
      less_than: "<",
      exists: "exists",
    };
    return (
      <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
        <span className="rounded bg-amber-500/12 px-1.5 py-0.5 font-mono text-amber-300 border border-amber-500/20 max-w-[92px] truncate">
          {cleanExpr(String(c.left || "value"))}
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">
          {opLabel[c.operator || "equals"] || "="}
        </span>
        {c.operator !== "exists" && (
          <span className="rounded bg-muted/80 px-1.5 py-0.5 font-mono text-foreground/90 max-w-[92px] truncate">
            {cleanExpr(String(c.right || "…"))}
          </span>
        )}
      </div>
    );
  }

  if (data.kind === "int_http_request") {
    let host = String(c.url || "Configure URL");
    try {
      const u = new URL(host);
      host = `${u.hostname}${u.pathname === "/" ? "" : u.pathname}`;
    } catch {
      // keep raw
    }
    return (
      <div className="flex items-center gap-1.5 text-[10.5px]">
        <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-violet-300 border border-violet-500/25">
          {String(c.method || "POST").toUpperCase()}
        </span>
        <span className="truncate font-mono text-muted-foreground">{host}</span>
      </div>
    );
  }

  if (data.kind === "trigger_webhook") {
    return (
      <div className="flex items-center gap-1.5 text-[10.5px]">
        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300 border border-emerald-500/25">
          POST
        </span>
        <span className="truncate font-mono text-muted-foreground">
          /api/automations/webhook/…
        </span>
      </div>
    );
  }

  if (data.kind === "logic_delay") {
    return (
      <p className="text-[11px] text-muted-foreground">
        Pause flow for{" "}
        <span className="font-mono font-medium text-foreground">
          {c.seconds ?? 1}s
        </span>
      </p>
    );
  }

  if (data.kind === "logic_transform") {
    const count = Array.isArray(c.fields) ? c.fields.length : 0;
    return (
      <p className="text-[11px] text-muted-foreground">
        Map{" "}
        <span className="font-mono font-medium text-foreground">
          {count} {count === 1 ? "field" : "fields"}
        </span>{" "}
        for downstream nodes
      </p>
    );
  }

  const summary =
    data.kind === "crm_upsert_contact"
      ? `Upsert ${cleanExpr(String(c.email || "contact"))}`
      : data.kind === "crm_create_ticket"
        ? cleanExpr(String(c.title || "Create pipeline deal"))
        : data.kind === "crm_notify"
          ? cleanExpr(String(c.message || "Send workspace alert"))
          : data.kind === "int_slack_discord"
            ? `Post to ${c.provider === "discord" ? "Discord" : "Slack"}`
            : NODE_REGISTRY[data.kind]?.shortDesc || "";

  return (
    <p className="truncate text-[11px] text-muted-foreground">{summary}</p>
  );
}

const WorkflowNodeComponent = memo(({ id, data, selected }: NodeProps) => {
  const { setNodes, setEdges, getNode } = useReactFlow();
  const nodeData = data as WorkflowNodeData;
  const def = NODE_REGISTRY[nodeData.kind];
  const meta = CATEGORY_META[def?.category || "crm"];
  const Icon = getNodeIcon(nodeData.kind);
  const isTrigger = def?.category === "trigger";
  const isBranching = Boolean(def?.isBranching);
  const status = nodeData.runtimeStatus || "idle";

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = getNode(id);
    if (!current) return;
    const newId = `n-${uuid().slice(0, 8)}`;
    setNodes((nds) => [
      ...nds,
      {
        ...current,
        id: newId,
        selected: false,
        position: {
          x: current.position.x + 36,
          y: current.position.y + 110,
        },
        data: {
          ...nodeData,
          label: `${nodeData.label} (Copy)`,
          runtimeStatus: "idle",
          config: JSON.parse(JSON.stringify(nodeData.config || {})),
        },
      },
    ]);
    window.dispatchEvent(new CustomEvent("projex:workflow-dirty"));
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
    window.dispatchEvent(new CustomEvent("projex:workflow-dirty"));
  };

  return (
    <div
      className={cn(
        "group relative w-[272px] border bg-card text-card-foreground transition-colors duration-150",
        // Signature n8n trigger pill-left silhouette vs crisp rounded action node
        isTrigger ? "rounded-l-[22px] rounded-r-2xl" : "rounded-2xl",
        "shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_12px_30px_-14px_rgba(0,0,0,0.65)]",
        selected
          ? "border-primary/90 ring-[3px] ring-primary/20 shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset,0_16px_38px_-12px_rgba(16,185,129,0.28)]"
          : "border-border/80 hover:border-foreground/25",
        status === "success" && !selected && "border-emerald-500/55",
        status === "error" && "border-rose-500/80 ring-[3px] ring-rose-500/20",
        status === "running" && "border-amber-400/70 ring-[3px] ring-amber-400/15",
        status === "skipped" && "opacity-50"
      )}
    >
      {/* Floating Quick-Action Pill on Hover / Select */}
      <div
        className={cn(
          "nodrag nopan absolute -top-8 right-2 flex items-center gap-0.5 rounded-lg border border-border/80 bg-background p-0.5 shadow-lg transition-all duration-150",
          selected
            ? "opacity-100 translate-y-0"
            : "pointer-events-none opacity-0 translate-y-1 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0"
        )}
      >
        <button
          type="button"
          onClick={handleDuplicate}
          title="Duplicate node"
          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={handleDelete}
          title="Delete node"
          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-400"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Subtle Category Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-px top-3 bottom-3 w-[3px] rounded-full opacity-85"
        style={{ backgroundColor: meta.hex }}
      />

      {/* Input Handle (non-triggers) */}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!-left-[7px] !h-3.5 !w-3.5 !rounded-full !border-2 !border-card !bg-zinc-400 !shadow-sm transition-transform duration-150 hover:!scale-125 hover:!bg-primary"
        />
      )}

      {/* Main Content */}
      <div className="px-3.5 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 shadow-inner"
              style={{
                background: `linear-gradient(145deg, ${meta.hex}24 0%, ${meta.hex}0A 100%)`,
                color: meta.hex,
              }}
            >
              <Icon className="h-4 w-4" />
              {isTrigger && (
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-card bg-emerald-500 text-zinc-950">
                  <Zap className="h-2.5 w-2.5 fill-current" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-foreground">
                {nodeData.label}
              </p>
              <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground/80">
                {isTrigger ? "Trigger" : meta.label}
              </p>
            </div>
          </div>

          {/* Crisp Status Indicator */}
          {status !== "idle" && (
            <div
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold",
                status === "running" &&
                  "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
                status === "success" &&
                  "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
                status === "error" &&
                  "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30",
                status === "skipped" &&
                  "bg-muted text-muted-foreground ring-1 ring-border"
              )}
            >
              {status === "running" && (
                <Loader2 className="h-2.5 w-2.5 animate-spin" />
              )}
              {status === "success" && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
              {status === "error" && <X className="h-2.5 w-2.5 stroke-[2.5]" />}
              {status === "success" && `${nodeData.runtimeDurationMs ?? 0}ms`}
              {status === "error" && "ERR"}
              {status === "skipped" && "SKIP"}
            </div>
          )}
        </div>

        {/* Clean Human-Readable Preview Strip */}
        <div
          className={cn(
            "border-t border-border/50 pt-2",
            isBranching && "pr-11"
          )}
        >
          <NodePreviewBody data={nodeData} />
        </div>
      </div>

      {/* Output Handles */}
      {isBranching ? (
        <>
          <span className="pointer-events-none absolute right-3 top-[32%] -translate-y-1/2 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-wider text-emerald-400">
            TRUE
          </span>
          <Handle
            id="true"
            type="source"
            position={Position.Right}
            style={{ top: "32%" }}
            className="!-right-[7px] !h-3.5 !w-3.5 !rounded-full !border-2 !border-card !bg-emerald-500 transition-transform duration-150 hover:!scale-125"
          />

          <span className="pointer-events-none absolute right-3 top-[72%] -translate-y-1/2 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-wider text-rose-400">
            FALSE
          </span>
          <Handle
            id="false"
            type="source"
            position={Position.Right}
            style={{ top: "72%" }}
            className="!-right-[7px] !h-3.5 !w-3.5 !rounded-full !border-2 !border-card !bg-rose-500 transition-transform duration-150 hover:!scale-125"
          />
        </>
      ) : (
        <Handle
          type="source"
          position={Position.Right}
          className="!-right-[7px] !h-3.5 !w-3.5 !rounded-full !border-2 !border-card !bg-primary transition-transform duration-150 hover:!scale-125"
        />
      )}
    </div>
  );
});

WorkflowNodeComponent.displayName = "WorkflowNodeComponent";
export default WorkflowNodeComponent;
