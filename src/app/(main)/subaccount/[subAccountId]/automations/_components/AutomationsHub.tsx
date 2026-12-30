"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  GitBranch,
  History,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Workflow,
  XCircle,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  createAutomation,
  deleteAutomation,
  duplicateAutomation,
  toggleAutomationPublished,
} from "@/lib/automations/actions";
import {
  CATEGORY_META,
  NODE_REGISTRY,
  WORKFLOW_TEMPLATES,
} from "@/lib/automations/node-registry";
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
        templateId ? "Template workflow created" : "New workflow created"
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
            ? `"${item.name}" is now live`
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
    <div className="mx-auto max-w-[1380px] space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-primary">
            <Zap className="h-3.5 w-3.5" />
            <span>Workflow Engine</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Automations Hub
          </h1>
          <p className="text-xs text-muted-foreground">
            Build branching n8n-style workflows connecting funnel forms, Stripe
            checkouts, CRM pipelines, and external webhooks.
          </p>
        </div>

        <Button
          onClick={() => handleCreate()}
          disabled={creatingId !== null}
          className="h-9 gap-2 px-4 text-xs font-medium"
        >
          {creatingId === "blank" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          New Workflow
        </Button>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Active Workflows",
            value: `${stats.active} / ${automations.length}`,
            sub: "Listening for live events",
            icon: Workflow,
          },
          {
            label: "Recent Runs",
            value: String(stats.totalRuns),
            sub: "Last 30 recorded executions",
            icon: Activity,
          },
          {
            label: "Success Rate",
            value: `${stats.successRate}%`,
            sub: "Completed without node errors",
            icon: CheckCircle2,
          },
          {
            label: "Avg Execution",
            value: stats.avgMs ? `${stats.avgMs}ms` : "—",
            sub: "End-to-end graph runtime",
            icon: Clock,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-border/80 bg-background/70 p-4"
            >
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* 1-Click Starter Templates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              1-Click Workflow Templates
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {WORKFLOW_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              disabled={creatingId !== null}
              onClick={() => handleCreate(tpl.id)}
              className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-background/70 p-4 text-left transition-all hover:border-primary/60 hover:bg-card disabled:opacity-60"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                    {tpl.nodes.length} nodes
                  </span>
                  {creatingId === tpl.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  )}
                </div>
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {tpl.name}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/60">
                {tpl.nodes.slice(0, 4).map((n) => {
                  const def = NODE_REGISTRY[n.data.kind];
                  const meta = CATEGORY_META[def.category];
                  return (
                    <span
                      key={n.id}
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[10px] border",
                        meta.badgeClass
                      )}
                    >
                      {n.data.label}
                    </span>
                  );
                })}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tabs + Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-border/80 bg-background/70 p-1">
            <button
              type="button"
              onClick={() => setTab("workflows")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                tab === "workflows"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <GitBranch className="h-3.5 w-3.5 text-primary" />
              Workflows ({automations.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("executions")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                tab === "executions"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <History className="h-3.5 w-3.5 text-primary" />
              Executions ({initialExecutions.length})
            </button>
          </div>

          {tab === "workflows" && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search workflows…"
                  className="h-8 pl-8 text-xs"
                />
              </div>
              <div className="inline-flex rounded-lg border border-border/80 bg-background/70 p-0.5 text-[11px]">
                {(["all", "active", "paused"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "rounded-md px-2.5 py-1 capitalize transition-colors",
                      statusFilter === s
                        ? "bg-card text-foreground font-medium"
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
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/70">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-primary">
                  <Workflow className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  {automations.length === 0
                    ? "No workflows yet"
                    : "No matching workflows"}
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Start from one of the 1-click templates above or open a blank
                  node-graph canvas.
                </p>
                <Button
                  size="sm"
                  onClick={() => handleCreate()}
                  className="mt-4 h-8 gap-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Workflow
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-card/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/subaccount/${subAccountId}/automations/${item.id}`}
                          className="truncate text-sm font-semibold text-foreground hover:text-primary transition-colors"
                        >
                          {item.name}
                        </Link>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-mono text-[10px] font-medium border",
                            item.published
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                              : "border-border bg-muted/60 text-muted-foreground"
                          )}
                        >
                          {item.published ? "Active" : "Paused"}
                        </span>
                        <span className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.nodeCount} nodes · {item.executionCount} runs
                        </span>
                      </div>

                      {item.description && (
                        <p className="truncate text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span>
                          Updated{" "}
                          {formatDistanceToNow(new Date(item.updatedAt), {
                            addSuffix: true,
                          })}
                        </span>
                        {item.lastExecution && (
                          <>
                            <span>·</span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 font-mono text-[10px]",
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
                              Last run {item.lastExecution.durationMs}ms
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex items-center gap-2 pr-1">
                        <Switch
                          checked={item.published}
                          onCheckedChange={(checked) =>
                            handleToggle(item, checked)
                          }
                          aria-label={`Toggle ${item.name}`}
                        />
                      </div>

                      <Link
                        href={`/subaccount/${subAccountId}/automations/${item.id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                      >
                        Open Studio
                        <ArrowRight className="h-3 w-3" />
                      </Link>

                      <button
                        type="button"
                        title="Duplicate workflow"
                        onClick={() => handleDuplicate(item)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        title="Delete workflow"
                        onClick={() => handleDelete(item)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Execution History Tab */}
        {tab === "executions" && (
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/70">
            {initialExecutions.length === 0 ? (
              <div className="py-16 text-center text-xs text-muted-foreground">
                No workflow executions yet. Open any workflow and click{" "}
                <strong className="text-foreground">Execute Workflow</strong> to
                run a live test.
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {initialExecutions.map((exec) => {
                  const open = expandedExecId === exec.id;
                  return (
                    <div key={exec.id} className="p-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedExecId(open ? null : exec.id)
                        }
                        className="flex w-full items-center justify-between gap-3 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {exec.status === "SUCCESS" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {exec.automationName || "Workflow"}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {exec.triggerType} · {exec.steps.length} steps ·{" "}
                              {exec.durationMs}ms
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
                        <div className="mt-3 space-y-2 rounded-xl border border-border/70 bg-card/70 p-3">
                          {exec.error && (
                            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                              {exec.error}
                            </p>
                          )}
                          <div className="space-y-1.5">
                            {exec.steps.map((s) => (
                              <div
                                key={s.nodeId}
                                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-xs"
                              >
                                <span className="font-medium text-foreground">
                                  {s.nodeLabel}
                                </span>
                                <span
                                  className={cn(
                                    "font-mono text-[10px]",
                                    s.status === "success" &&
                                      "text-emerald-400",
                                    s.status === "error" && "text-rose-400",
                                    s.status === "skipped" &&
                                      "text-muted-foreground"
                                  )}
                                >
                                  {s.status.toUpperCase()} · {s.durationMs}ms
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
      </div>
    </div>
  );
}
