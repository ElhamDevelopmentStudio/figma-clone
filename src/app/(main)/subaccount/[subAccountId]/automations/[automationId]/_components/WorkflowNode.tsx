"use client";

import React, { memo } from "react";
import { Handle, NodeProps, Position } from "@xyflow/react";
import {
  ArrowRightLeft,
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  FileInput,
  GitBranch,
  Globe,
  Kanban,
  Loader2,
  MessageSquare,
  Play,
  Sliders,
  UserPlus,
  Webhook,
  XCircle,
} from "lucide-react";
import { CATEGORY_META, NODE_REGISTRY } from "@/lib/automations/node-registry";
import { WorkflowNodeData, WorkflowNodeKind } from "@/lib/automations/types";
import { cn } from "@/lib/utils";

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
    case "logic_if":
      return GitBranch;
    case "logic_transform":
      return Sliders;
    case "logic_delay":
      return Clock;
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
      return MessageSquare;
  }
}

function getConfigSummary(data: WorkflowNodeData): string {
  const c = data.config || {};
  switch (data.kind) {
    case "logic_if":
      return `${c.left || "?"} ${c.operator || "equals"} ${c.right || "?"}`;
    case "logic_delay":
      return `Wait ${c.seconds ?? 1}s`;
    case "logic_transform":
      return `${Array.isArray(c.fields) ? c.fields.length : 0} mapped fields`;
    case "crm_upsert_contact":
      return c.email || "Upsert CRM contact";
    case "crm_create_ticket":
      return c.title || "Create pipeline ticket";
    case "crm_notify":
      return c.message || "Send team alert";
    case "int_http_request":
      return `${c.method || "POST"} ${c.url || "Configure URL"}`;
    case "int_slack_discord":
      return `${c.provider === "discord" ? "Discord" : "Slack"} webhook`;
    case "trigger_webhook":
      return "POST /api/automations/webhook/…";
    default:
      return NODE_REGISTRY[data.kind]?.shortDesc || "";
  }
}

const WorkflowNodeComponent = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as WorkflowNodeData;
  const def = NODE_REGISTRY[nodeData.kind];
  const meta = CATEGORY_META[def?.category || "crm"];
  const Icon = getNodeIcon(nodeData.kind);
  const isTrigger = def?.category === "trigger";
  const isBranching = Boolean(def?.isBranching);

  const status = nodeData.runtimeStatus || "idle";

  return (
    <div
      className={cn(
        "group relative w-[248px] rounded-xl border bg-card/95 text-card-foreground shadow-lg transition-all duration-150 backdrop-blur-sm",
        selected
          ? "border-primary ring-2 ring-primary/35 shadow-primary/10"
          : "border-border/90 hover:border-border",
        status === "success" && !selected && "border-emerald-500/60",
        status === "error" && "border-rose-500/80 ring-2 ring-rose-500/20",
        status === "skipped" && "opacity-55"
      )}
    >
      {/* Category top accent hairline */}
      <div
        className="h-[3px] w-full rounded-t-[11px]"
        style={{ backgroundColor: meta.hex }}
      />

      {/* Input Handle (non-triggers) */}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-3 !w-3 !border-2 !border-background !bg-zinc-400 transition-colors hover:!bg-primary"
        />
      )}

      {/* Body */}
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                meta.badgeClass
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {nodeData.label}
              </p>
              <p className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                {meta.label}
              </p>
            </div>
          </div>

          {/* Live Runtime Status Pill */}
          {status !== "idle" && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-medium",
                status === "running" &&
                  "bg-amber-500/15 text-amber-400 border border-amber-500/30",
                status === "success" &&
                  "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
                status === "error" &&
                  "bg-rose-500/15 text-rose-400 border border-rose-500/30",
                status === "skipped" &&
                  "bg-muted text-muted-foreground border border-border"
              )}
            >
              {status === "running" && (
                <Loader2 className="h-2.5 w-2.5 animate-spin" />
              )}
              {status === "success" && <CheckCircle2 className="h-2.5 w-2.5" />}
              {status === "error" && <XCircle className="h-2.5 w-2.5" />}
              {status === "success" && `${nodeData.runtimeDurationMs ?? 0}ms`}
              {status === "error" && "ERR"}
              {status === "skipped" && "SKIP"}
            </span>
          )}
        </div>

        <p className="truncate rounded-md bg-background/70 px-2 py-1 font-mono text-[10px] text-muted-foreground border border-border/50">
          {getConfigSummary(nodeData)}
        </p>
      </div>

      {/* Output Handles */}
      {isBranching ? (
        <>
          <div className="pointer-events-none absolute right-2.5 top-[34%] -translate-y-1/2 font-mono text-[9px] font-semibold text-emerald-400">
            T
          </div>
          <Handle
            id="true"
            type="source"
            position={Position.Right}
            style={{ top: "34%" }}
            className="!h-3 !w-3 !border-2 !border-background !bg-emerald-500"
          />
          <div className="pointer-events-none absolute right-2.5 top-[72%] -translate-y-1/2 font-mono text-[9px] font-semibold text-rose-400">
            F
          </div>
          <Handle
            id="false"
            type="source"
            position={Position.Right}
            style={{ top: "72%" }}
            className="!h-3 !w-3 !border-2 !border-background !bg-rose-500"
          />
        </>
      ) : (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-3 !w-3 !border-2 !border-background !bg-primary"
        />
      )}
    </div>
  );
});

WorkflowNodeComponent.displayName = "WorkflowNodeComponent";
export default WorkflowNodeComponent;
