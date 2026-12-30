"use client";

import React, { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_META, NODE_REGISTRY } from "@/lib/automations/node-registry";
import {
  NodeStepLog,
  StoredWorkflowNode,
  WorkspaceResources,
} from "@/lib/automations/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getNodeIcon } from "./WorkflowNode";

type Props = {
  automationId: string;
  node: StoredWorkflowNode | null;
  resources: WorkspaceResources;
  lastStepLog?: NodeStepLog;
  triggerVariables: { label: string; expr: string }[];
  onChangeLabel: (label: string) => void;
  onChangeConfig: (patch: Record<string, any>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

export default function NodeInspector({
  automationId,
  node,
  resources,
  lastStepLog,
  triggerVariables,
  onChangeLabel,
  onChangeConfig,
  onDuplicate,
  onDelete,
}: Props) {
  const [tab, setTab] = useState<"config" | "io">("config");
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!node) {
    return (
      <aside className="hidden lg:flex w-[320px] shrink-0 flex-col border-l border-border/80 bg-background p-5">
        <div className="my-auto space-y-4 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-primary">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">
              Select a node to configure
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Click any node on the canvas to edit its parameters, map dynamic
              variables, or inspect its execution output.
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card/60 p-3 text-left font-mono text-[10px] text-muted-foreground space-y-1.5">
            <div className="flex justify-between">
              <span>Quick-add node</span>
              <span className="text-foreground">Tab</span>
            </div>
            <div className="flex justify-between">
              <span>Save workflow</span>
              <span className="text-foreground">⌘S</span>
            </div>
            <div className="flex justify-between">
              <span>Duplicate node</span>
              <span className="text-foreground">⌘D</span>
            </div>
            <div className="flex justify-between">
              <span>Delete selected</span>
              <span className="text-foreground">⌫</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const def = NODE_REGISTRY[node.data.kind];
  const meta = CATEGORY_META[def.category];
  const Icon = getNodeIcon(node.data.kind);
  const config = node.data.config || {};

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/automations/webhook/${automationId}`
      : `/api/automations/webhook/${automationId}`;

  const copyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
    toast.success("Copied webhook URL");
    setTimeout(() => setCopiedUrl(false), 1600);
  };

  const insertVariable = (fieldKey: string, expr: string) => {
    const current = String(config[fieldKey] || "");
    onChangeConfig({ [fieldKey]: current ? `${current} ${expr}` : expr });
  };

  // All lanes across pipelines for Move Deal / Create Deal
  const selectedPipeline = resources.pipelines.find(
    (p) => p.id === config.pipelineId
  );
  const availableLanes = selectedPipeline
    ? selectedPipeline.Lane
    : resources.pipelines.flatMap((p) =>
        p.Lane.map((l) => ({ id: l.id, name: `${p.name} → ${l.name}` }))
      );

  return (
    <aside className="hidden lg:flex w-[336px] shrink-0 flex-col border-l border-border/80 bg-background">
      {/* Header */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border/70 px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
              meta.badgeClass
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="truncate text-xs font-semibold text-foreground">
            {def.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Duplicate node (⌘D)"
            onClick={onDuplicate}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Delete node (⌫)"
            onClick={onDelete}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Config / I/O Tabs */}
      <div className="border-b border-border/70 p-2">
        <div className="grid grid-cols-2 rounded-lg border border-border/80 bg-card p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setTab("config")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md py-1.5 font-medium transition-colors",
              tab === "config"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <SlidersHorizontal className="h-3 w-3 text-primary" />
            Parameters
          </button>
          <button
            type="button"
            onClick={() => setTab("io")}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md py-1.5 font-medium transition-colors",
              tab === "io"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Code2 className="h-3 w-3 text-primary" />
            I/O Data
            {lastStepLog && (
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  lastStepLog.status === "success" && "bg-emerald-400",
                  lastStepLog.status === "error" && "bg-rose-400",
                  lastStepLog.status === "skipped" && "bg-zinc-500"
                )}
              />
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {tab === "io" ? (
          lastStepLog ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-3 py-2 text-xs">
                <span className="font-mono text-[10px] uppercase text-muted-foreground">
                  Status
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold",
                    lastStepLog.status === "success" && "text-emerald-400",
                    lastStepLog.status === "error" && "text-rose-400",
                    lastStepLog.status === "skipped" && "text-muted-foreground"
                  )}
                >
                  {lastStepLog.status.toUpperCase()} · {lastStepLog.durationMs}
                  ms
                </span>
              </div>

              {lastStepLog.error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  {lastStepLog.error}
                </div>
              )}

              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Output JSON
                </p>
                <pre className="max-h-60 overflow-auto rounded-xl border border-border/70 bg-zinc-950 p-3 font-mono text-[11px] text-emerald-300">
                  {JSON.stringify(lastStepLog.output, null, 2)}
                </pre>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Input Snapshot
                </p>
                <pre className="max-h-48 overflow-auto rounded-xl border border-border/70 bg-zinc-950 p-3 font-mono text-[11px] text-zinc-300">
                  {JSON.stringify(lastStepLog.input, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Run <strong className="text-foreground">Execute Workflow</strong>{" "}
              to inspect this node&apos;s live input and output JSON.
            </div>
          )
        ) : (
          <>
            {/* Node Label */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-muted-foreground">
                Node Name
              </label>
              <Input
                value={node.data.label}
                onChange={(e) => onChangeLabel(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            {/* Incoming Webhook Endpoint Box */}
            {node.data.kind === "trigger_webhook" && (
              <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/[0.04] p-3">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                    Live POST Endpoint
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Input
                      readOnly
                      value={webhookUrl}
                      className="h-8 font-mono text-[10.5px] bg-background"
                    />
                    <button
                      type="button"
                      onClick={copyWebhook}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground hover:border-primary/50"
                    >
                      {copiedUrl ? (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Optional Secret Header (`x-projex-secret`)
                  </label>
                  <Input
                    value={config.secretHeader || ""}
                    onChange={(e) =>
                      onChangeConfig({ secretHeader: e.target.value })
                    }
                    placeholder="Leave empty for public webhook"
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
            )}

            {/* Trigger Sample Test Payload */}
            {def.category === "trigger" && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Test Payload JSON (used by Execute Workflow)
                </label>
                <Textarea
                  rows={6}
                  value={config.samplePayload || "{}"}
                  onChange={(e) =>
                    onChangeConfig({ samplePayload: e.target.value })
                  }
                  className="font-mono text-[11px] leading-relaxed"
                />
              </div>
            )}

            {/* IF Condition */}
            {node.data.kind === "logic_if" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Value A (supports expressions)
                  </label>
                  <Input
                    value={config.left || ""}
                    onChange={(e) => onChangeConfig({ left: e.target.value })}
                    placeholder="{{trigger.amount}}"
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Operator
                  </label>
                  <select
                    value={config.operator || "equals"}
                    onChange={(e) =>
                      onChangeConfig({ operator: e.target.value })
                    }
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="equals">Equals</option>
                    <option value="not_equals">Not equals</option>
                    <option value="contains">Contains</option>
                    <option value="not_contains">Does not contain</option>
                    <option value="greater_than">Greater than (&gt;)</option>
                    <option value="less_than">Less than (&lt;)</option>
                    <option value="exists">Is not empty</option>
                  </select>
                </div>
                {config.operator !== "exists" && (
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Value B
                    </label>
                    <Input
                      value={config.right || ""}
                      onChange={(e) =>
                        onChangeConfig({ right: e.target.value })
                      }
                      placeholder="1000"
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                )}
                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("left", expr)}
                />
              </div>
            )}

            {/* Transform / Set Fields */}
            {node.data.kind === "logic_transform" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-muted-foreground">
                    Mapped Fields
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        fields: [
                          ...(Array.isArray(config.fields)
                            ? config.fields
                            : []),
                          { key: "", value: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add field
                  </button>
                </div>
                {(Array.isArray(config.fields) ? config.fields : []).map(
                  (f: { key: string; value: string }, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/50 p-2"
                    >
                      <Input
                        value={f.key}
                        onChange={(e) => {
                          const next = [...config.fields];
                          next[idx] = { ...f, key: e.target.value };
                          onChangeConfig({ fields: next });
                        }}
                        placeholder="key"
                        className="h-7 w-24 font-mono text-[11px]"
                      />
                      <Input
                        value={f.value}
                        onChange={(e) => {
                          const next = [...config.fields];
                          next[idx] = { ...f, value: e.target.value };
                          onChangeConfig({ fields: next });
                        }}
                        placeholder="{{trigger.name}}"
                        className="h-7 flex-1 font-mono text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = config.fields.filter(
                            (_: any, i: number) => i !== idx
                          );
                          onChangeConfig({ fields: next });
                        }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                )}
              </div>
            )}

            {/* Delay */}
            {node.data.kind === "logic_delay" && (
              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground">
                  Wait duration (seconds, max 10)
                </label>
                <Input
                  type="number"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={config.seconds ?? 1}
                  onChange={(e) =>
                    onChangeConfig({ seconds: Number(e.target.value) })
                  }
                  className="h-8 font-mono text-xs"
                />
              </div>
            )}

            {/* CRM Upsert Contact */}
            {node.data.kind === "crm_upsert_contact" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Contact Name
                  </label>
                  <Input
                    value={config.name || ""}
                    onChange={(e) => onChangeConfig({ name: e.target.value })}
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Contact Email
                  </label>
                  <Input
                    value={config.email || ""}
                    onChange={(e) => onChangeConfig({ email: e.target.value })}
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("email", expr)}
                />
              </div>
            )}

            {/* CRM Create Pipeline Deal */}
            {node.data.kind === "crm_create_ticket" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Pipeline
                  </label>
                  <select
                    value={config.pipelineId || ""}
                    onChange={(e) =>
                      onChangeConfig({ pipelineId: e.target.value, laneId: "" })
                    }
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="">Auto-select first pipeline</option>
                    {resources.pipelines.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Target Lane
                  </label>
                  <select
                    value={config.laneId || ""}
                    onChange={(e) => onChangeConfig({ laneId: e.target.value })}
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="">First lane in pipeline</option>
                    {availableLanes.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Deal Title
                  </label>
                  <Input
                    value={config.title || ""}
                    onChange={(e) => onChangeConfig({ title: e.target.value })}
                    className="h-8 font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Value ($)
                    </label>
                    <Input
                      value={config.value || ""}
                      onChange={(e) =>
                        onChangeConfig({ value: e.target.value })
                      }
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Tag (optional)
                    </label>
                    <select
                      value={config.tagId || ""}
                      onChange={(e) =>
                        onChangeConfig({ tagId: e.target.value })
                      }
                      className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="">None</option>
                      {resources.tags.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Description
                  </label>
                  <Textarea
                    rows={2}
                    value={config.description || ""}
                    onChange={(e) =>
                      onChangeConfig({ description: e.target.value })
                    }
                    className="font-mono text-xs"
                  />
                </div>

                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("title", expr)}
                />
              </div>
            )}

            {/* CRM Move Deal */}
            {node.data.kind === "crm_move_ticket" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Ticket ID Expression
                  </label>
                  <Input
                    value={config.ticketId || ""}
                    onChange={(e) =>
                      onChangeConfig({ ticketId: e.target.value })
                    }
                    placeholder="{{trigger.ticketId}}"
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Destination Lane
                  </label>
                  <select
                    value={config.targetLaneId || ""}
                    onChange={(e) =>
                      onChangeConfig({ targetLaneId: e.target.value })
                    }
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                  >
                    <option value="">Select target lane…</option>
                    {resources.pipelines.flatMap((p) =>
                      p.Lane.map((l) => (
                        <option key={l.id} value={l.id}>
                          {p.name} → {l.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            )}

            {/* Workspace Notification */}
            {node.data.kind === "crm_notify" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Notification Message
                  </label>
                  <Textarea
                    rows={3}
                    value={config.message || ""}
                    onChange={(e) =>
                      onChangeConfig({ message: e.target.value })
                    }
                    className="font-mono text-xs"
                  />
                </div>
                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("message", expr)}
                />
              </div>
            )}

            {/* HTTP Request */}
            {node.data.kind === "int_http_request" && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Method
                    </label>
                    <select
                      value={config.method || "POST"}
                      onChange={(e) =>
                        onChangeConfig({ method: e.target.value })
                      }
                      className="h-8 w-full rounded-md border border-input bg-background px-2 font-mono text-xs"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      URL
                    </label>
                    <Input
                      value={config.url || ""}
                      onChange={(e) => onChangeConfig({ url: e.target.value })}
                      placeholder="https://api.example.com/hook"
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Headers (JSON)
                  </label>
                  <Textarea
                    rows={3}
                    value={config.headersJson || "{}"}
                    onChange={(e) =>
                      onChangeConfig({ headersJson: e.target.value })
                    }
                    className="font-mono text-[11px]"
                  />
                </div>
                {config.method !== "GET" && (
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Body (JSON)
                    </label>
                    <Textarea
                      rows={5}
                      value={config.bodyJson || "{}"}
                      onChange={(e) =>
                        onChangeConfig({ bodyJson: e.target.value })
                      }
                      className="font-mono text-[11px]"
                    />
                  </div>
                )}
                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("bodyJson", expr)}
                />
              </div>
            )}

            {/* Slack / Discord */}
            {node.data.kind === "int_slack_discord" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Channel Provider
                  </label>
                  <div className="grid grid-cols-2 rounded-lg border border-border/80 bg-card p-0.5 text-xs">
                    {(["slack", "discord"] as const).map((prov) => (
                      <button
                        key={prov}
                        type="button"
                        onClick={() => onChangeConfig({ provider: prov })}
                        className={cn(
                          "rounded-md py-1 capitalize transition-colors",
                          (config.provider || "slack") === prov
                            ? "bg-muted text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {prov}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Incoming Webhook URL
                  </label>
                  <Input
                    value={config.webhookUrl || ""}
                    onChange={(e) =>
                      onChangeConfig({ webhookUrl: e.target.value })
                    }
                    placeholder="https://hooks.slack.com/services/..."
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Message
                  </label>
                  <Textarea
                    rows={3}
                    value={config.message || ""}
                    onChange={(e) =>
                      onChangeConfig({ message: e.target.value })
                    }
                    className="font-mono text-xs"
                  />
                </div>
                <VariableChips
                  variables={triggerVariables}
                  onPick={(expr) => insertVariable("message", expr)}
                />
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function VariableChips({
  variables,
  onPick,
}: {
  variables: { label: string; expr: string }[];
  onPick: (expr: string) => void;
}) {
  if (!variables.length) return null;
  return (
    <div className="space-y-1.5 pt-1 border-t border-border/60">
      <p className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        Insert Dynamic Variable
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variables.map((v) => (
          <button
            key={v.expr}
            type="button"
            onClick={() => onPick(v.expr)}
            className="rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary transition-colors hover:bg-primary/20"
          >
            {v.expr}
          </button>
        ))}
      </div>
    </div>
  );
}
