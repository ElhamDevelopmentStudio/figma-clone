"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  CreditCard,
  FileInput,
  Kanban,
  Loader2,
  Play,
  Plus,
  Search,
  Trash2,
  Webhook,
  Workflow,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  createAutomation,
  deleteAutomation,
  duplicateAutomation,
  toggleAutomationPublished,
} from "@/lib/automations/actions";
import { WORKFLOW_TEMPLATES } from "@/lib/automations/node-registry";
import {
  AutomationExecutionSummary,
  WorkflowNodeKind,
} from "@/lib/automations/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type AutomationItem = {
  id: string;
  name: string;
  description: string;
  triggerType: string;
  published: boolean;
  nodeCount: number;
  nodeKinds: WorkflowNodeKind[];
  executionCount: number;
  lastExecution: {
    id: string;
    status: "SUCCESS" | "ERROR" | "RUNNING";
    durationMs: number;
    createdAt: string;
  } | null;
  updatedAt: string;
  createdAt: string;
};

type Props = {
  subAccountId: string;
  initialAutomations: AutomationItem[];
  initialExecutions: AutomationExecutionSummary[];
};

const TRIGGER_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  CONTACT_FORM: { label: "Funnel form", icon: FileInput },
  STRIPE_CHECKOUT: { label: "Stripe checkout", icon: CreditCard },
  TICKET_MOVED: { label: "Deal moved", icon: Kanban },
  WEBHOOK: { label: "Webhook", icon: Webhook },
  MANUAL: { label: "Manual", icon: Play },
};

function formatDuration(ms: number) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${ms}ms`;
}

export default function AutomationsHub({
  subAccountId,
  initialAutomations,
  initialExecutions,
}: Props) {
  const router = useRouter();
  const [automations, setAutomations] = useState(initialAutomations);
  const [tab, setTab] = useState<"workflows" | "executions">("workflows");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [expandedExecId, setExpandedExecId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const stats = useMemo(() => {
    const active = automations.filter((a) => a.published).length;
    const totalRuns = initialExecutions.length;
    const successes = initialExecutions.filter(
      (e) => e.status === "SUCCESS"
    ).length;
    const successRate =
      totalRuns > 0 ? Math.round((successes / totalRuns) * 100) : 100;
    const avgMs =
      totalRuns > 0
        ? Math.round(
            initialExecutions.reduce((acc, e) => acc + e.durationMs, 0) /
              totalRuns
          )
        : 0;
    return { active, totalRuns, successRate, avgMs };
  }, [automations, initialExecutions]);

  const filtered = useMemo(() => {
    return automations.filter((a) => {
      if (statusFilter === "active" && !a.published) return false;
      if (statusFilter === "paused" && a.published) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.triggerType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [automations, search, statusFilter]);

  const handleCreate = async (templateId?: string) => {
    setCreatingId(templateId || "blank");
    try {
      const res = await createAutomation({ subAccountId, templateId });
      toast.success(
        templateId ? "Created from template" : "New workflow created"
      );
      router.push(`/subaccount/${subAccountId}/automations/${res.id}`);
    } catch {
      toast.error("Could not create workflow");
      setCreatingId(null);
    }
  };

  const handleToggle = (item: AutomationItem, nextPublished: boolean) => {
    setAutomations((prev) =>
      prev.map((a) =>
        a.id === item.id ? { ...a, published: nextPublished } : a
      )
    );
    startTransition(async () => {
      try {
        await toggleAutomationPublished(item.id, subAccountId, nextPublished);
        toast.success(
          nextPublished
            ? `"${item.name}" is now active`
            : `"${item.name}" paused`
        );
      } catch {
        setAutomations((prev) =>
          prev.map((a) =>
            a.id === item.id ? { ...a, published: item.published } : a
          )
        );
        toast.error("Failed to update status");
      }
    });
  };

  const handleDuplicate = async (item: AutomationItem) => {
    try {
      const res = await duplicateAutomation(item.id, subAccountId);
      toast.success("Workflow duplicated");
      router.push(`/subaccount/${subAccountId}/automations/${res.id}`);
    } catch {
      toast.error("Could not duplicate workflow");
    }
  };

  const handleDelete = async (item: AutomationItem) => {
    setAutomations((prev) => prev.filter((a) => a.id !== item.id));
    try {
      await deleteAutomation(item.id, subAccountId);
      toast.success("Workflow deleted");
    } catch {
      setAutomations(initialAutomations);
      toast.error("Could not delete workflow");
    }
  };

  return (
    <div className="mx-auto max-w-[1260px] space-y-8 pb-12">
      {/* 1. Clean Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Automations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect funnel forms, Stripe checkouts, CRM pipelines, and webhooks.
          </p>
        </div>

        <Button
          onClick={() => handleCreate()}
          disabled={creatingId !== null}
          className="h-9 gap-1.5 px-4 text-xs font-medium"
        >
          {creatingId === "blank" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          New workflow
        </Button>
      </div>

      {/* 2. Unified Architectural Metrics Strip (One clean surface, not 4 bulky boxes) */}
      <div className="grid grid-cols-2 divide-y divide-border/60 overflow-hidden rounded-xl border border-border/80 bg-card/50 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
        {[
          {
            label: "Active workflows",
            value: `${stats.active}`,
            suffix: `/ ${automations.length}`,
            accent: stats.active > 0,
          },
          {
            label: "Total runs",
            value: String(stats.totalRuns),
            suffix: "recorded",
          },
          {
            label: "Success rate",
            value: `${stats.successRate}%`,
            suffix: "healthy",
          },
          {
            label: "Avg runtime",
            value: stats.avgMs ? formatDuration(stats.avgMs) : "—",
            suffix: "per run",
          },
        ].map((metric) => (
          <div key={metric.label} className="px-5 py-4">
            <p className="text-xs font-medium text-muted-foreground">
              {metric.label}
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span
                className={cn(
                  "text-2xl font-semibold tracking-tight",
                  metric.accent ? "text-primary" : "text-foreground"
                )}
              >
                {metric.value}
              </span>
              <span className="text-xs text-muted-foreground/80">
                {metric.suffix}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Quick-Start Templates (Immediately visible, clean & restrained) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Start from a template
          </h2>
          <span className="text-xs text-muted-foreground">
            Click any template to open it in the builder
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {WORKFLOW_TEMPLATES.map((tpl) => {
            const trig = TRIGGER_META[tpl.triggerType] || TRIGGER_META.MANUAL;
            const TrigIcon = trig.icon;
            return (
              <button
                key={tpl.id}
                type="button"
                disabled={creatingId !== null}
                onClick={() => handleCreate(tpl.id)}
                className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card/50 p-4 text-left transition-all duration-150 hover:border-foreground/25 hover:bg-card disabled:opacity-60"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border/80 bg-background text-primary">
                        <TrigIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {trig.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground/80">
                      {tpl.nodes.length} steps
                    </span>
                  </div>

                  <div>
                    <p className="text-[14px] font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                      {tpl.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                {/* Clean Monochrome Flow Chain — zero rainbow pill soup */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <p className="truncate font-mono text-[10.5px] text-muted-foreground/85">
                    {tpl.nodes
                      .slice(0, 3)
                      .map((n) => n.data.label)
                      .join(" → ")}
                    {tpl.nodes.length > 3 ? " …" : ""}
                  </p>
                  {creatingId === tpl.id ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Workflows & Executions Section */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 border-b border-border/70 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setTab("workflows")}
              className={cn(
                "text-sm font-semibold transition-colors",
                tab === "workflows"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Your workflows{" "}
              <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">
                {automations.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("executions")}
              className={cn(
                "text-sm font-semibold transition-colors",
                tab === "executions"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Run history{" "}
              <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">
                {initialExecutions.length}
              </span>
            </button>
          </div>

          {tab === "workflows" && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search workflows…"
                  className="h-8 rounded-lg border-border/80 bg-background pl-8 text-xs"
                />
              </div>
              <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5 text-[11px]">
                {(["all", "active", "paused"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "rounded-md px-2.5 py-1 capitalize transition-colors",
                      statusFilter === s
                        ? "bg-muted text-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Workflows List */}
        {tab === "workflows" && (
          <div className="overflow-hidden rounded-xl border border-border/80 bg-card/40">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                  <Workflow className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">
                  {automations.length === 0
                    ? "No workflows yet"
                    : "No matching workflows"}
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Pick a template above or create a blank workflow to get
                  started.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {filtered.map((item) => {
                  const trig =
                    TRIGGER_META[item.triggerType] || TRIGGER_META.MANUAL;
                  const TrigIcon = trig.icon;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-card/80 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground">
                          <TrigIcon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/subaccount/${subAccountId}/automations/${item.id}`}
                              className="truncate text-[14px] font-semibold text-foreground hover:text-primary transition-colors"
                            >
                              {item.name}
                            </Link>
                            <span className="text-xs text-muted-foreground/80">
                              · {trig.label}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>{item.nodeCount} nodes</span>
                            <span className="text-border">·</span>
                            <span>
                              {item.executionCount}{" "}
                              {item.executionCount === 1 ? "run" : "runs"}
                            </span>
                            {item.lastExecution && (
                              <>
                                <span className="text-border">·</span>
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 font-mono text-[11px]",
                                    item.lastExecution.status === "SUCCESS"
                                      ? "text-emerald-400"
                                      : "text-rose-400"
                                  )}
                                >
                                  {item.lastExecution.status === "SUCCESS" ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : (
                                    <XCircle className="h-3 w-3" />
                                  )}
                                  {formatDuration(
                                    item.lastExecution.durationMs
                                  )}
                                </span>
                              </>
                            )}
                            <span className="text-border">·</span>
                            <span>
                              Updated{" "}
                              {formatDistanceToNow(new Date(item.updatedAt), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Clear, Explicit Controls */}
                      <div className="flex items-center gap-3 shrink-0">
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                          <Switch
                            checked={item.published}
                            onCheckedChange={(checked) =>
                              handleToggle(item, checked)
                            }
                            aria-label={`Toggle ${item.name}`}
                            className="scale-90"
                          />
                          <span
                            className={cn(
                              "w-11 text-[11.5px] font-medium",
                              item.published
                                ? "text-emerald-400"
                                : "text-muted-foreground"
                            )}
                          >
                            {item.published ? "Active" : "Paused"}
                          </span>
                        </label>

                        <Link
                          href={`/subaccount/${subAccountId}/automations/${item.id}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                        >
                          Edit
                          <ArrowRight className="h-3 w-3" />
                        </Link>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Duplicate workflow"
                            onClick={() => handleDuplicate(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete workflow"
                            onClick={() => handleDelete(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Run History List */}
        {tab === "executions" && (
          <div className="overflow-hidden rounded-xl border border-border/80 bg-card/40">
            {initialExecutions.length === 0 ? (
              <div className="py-14 text-center text-xs text-muted-foreground">
                No runs recorded yet. Open a workflow and click{" "}
                <strong className="text-foreground">Execute</strong> to test it.
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {initialExecutions.map((exec) => {
                  const open = expandedExecId === exec.id;
                  const trig =
                    TRIGGER_META[exec.triggerType] || TRIGGER_META.MANUAL;
                  return (
                    <div key={exec.id} className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedExecId(open ? null : exec.id)
                        }
                        className="flex w-full items-center justify-between gap-3 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {exec.status === "SUCCESS" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-medium text-foreground">
                              {exec.automationName || "Workflow"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {trig.label} · {exec.steps.length} steps ·{" "}
                              <span className="font-mono">
                                {formatDuration(exec.durationMs)}
                              </span>
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(exec.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </button>

                      {open && (
                        <div className="mt-3 space-y-2 rounded-lg border border-border/60 bg-background/70 p-3">
                          {exec.error && (
                            <p className="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                              {exec.error}
                            </p>
                          )}
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            {exec.steps.map((s) => (
                              <div
                                key={s.nodeId}
                                className="flex items-center justify-between rounded-md border border-border/60 bg-card/70 px-2.5 py-1.5 text-xs"
                              >
                                <span className="truncate font-medium text-foreground">
                                  {s.nodeLabel}
                                </span>
                                <span
                                  className={cn(
                                    "shrink-0 font-mono text-[10.5px]",
                                    s.status === "success" &&
                                      "text-emerald-400",
                                    s.status === "error" && "text-rose-400",
                                    s.status === "skipped" &&
                                      "text-muted-foreground"
                                  )}
                                >
                                  {s.status === "skipped"
                                    ? "Skipped"
                                    : formatDuration(s.durationMs)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
