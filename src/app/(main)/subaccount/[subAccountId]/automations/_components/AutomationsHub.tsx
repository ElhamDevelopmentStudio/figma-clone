"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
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
  const [tab, setTab] = useState<"workflows" | "executions" | "templates">(
    "workflows"
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [expandedExecId, setExpandedExecId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const summary = useMemo(() => {
    const active = automations.filter((a) => a.published).length;
    const totalRuns = initialExecutions.length;
    const successes = initialExecutions.filter(
      (e) => e.status === "SUCCESS"
    ).length;
    const successRate =
      totalRuns > 0 ? Math.round((successes / totalRuns) * 100) : null;
    return { active, totalRuns, successRate };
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
            ? `"${item.name}" activated`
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

  const handleDuplicate = async (
    e: React.MouseEvent,
    item: AutomationItem
  ) => {
    e.stopPropagation();
    try {
      const res = await duplicateAutomation(item.id, subAccountId);
      toast.success("Workflow duplicated");
      router.push(`/subaccount/${subAccountId}/automations/${res.id}`);
    } catch {
      toast.error("Could not duplicate workflow");
    }
  };

  const handleDelete = async (e: React.MouseEvent, item: AutomationItem) => {
    e.stopPropagation();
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
    <div className="mx-auto max-w-[1200px] space-y-6 pb-12">
      {/* Clean Header — Title + Quiet Inline Telemetry + Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Automations
          </h1>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            {automations.length}{" "}
            {automations.length === 1 ? "workflow" : "workflows"}
            <span className="mx-2 text-border">·</span>
            <span
              className={cn(
                summary.active > 0 ? "text-emerald-400" : "text-muted-foreground"
              )}
            >
              {summary.active} active
            </span>
            {summary.totalRuns > 0 && (
              <>
                <span className="mx-2 text-border">·</span>
                <span>
                  {summary.totalRuns}{" "}
                  {summary.totalRuns === 1 ? "run" : "runs"}
                </span>
                {summary.successRate !== null && (
                  <>
                    <span className="mx-2 text-border">·</span>
                    <span>{summary.successRate}% success</span>
                  </>
                )}
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTab("templates")}
            className="h-9 px-3.5 text-xs border-border/80 bg-background hover:bg-muted"
          >
            Templates
          </Button>
          <Button
            size="sm"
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
      </div>

      {/* Unified Underline Navigation + Contextual Filter Controls */}
      <div className="flex flex-col gap-3 border-b border-border/70 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex items-center gap-6 -mb-px">
          {(
            [
              { id: "workflows", label: "Workflows", count: automations.length },
              {
                id: "executions",
                label: "Executions",
                count: initialExecutions.length,
              },
              {
                id: "templates",
                label: "Templates",
                count: WORKFLOW_TEMPLATES.length,
              },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 border-b-2 pb-3 text-[13px] font-medium transition-colors",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {tab === "workflows" && (
          <div className="flex items-center gap-2 pb-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter workflows…"
                className="h-8 rounded-lg border-border/70 bg-background pl-8 text-xs"
              />
            </div>

            <div className="inline-flex rounded-lg border border-border/70 bg-background p-0.5 text-[11px]">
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

      {/* TAB 1: WORKFLOWS TABLE (Primary Task First) */}
      {tab === "workflows" && (
        <div className="space-y-6">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-background/40 px-6 py-16 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground">
                <Workflow className="h-4 w-4" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                {automations.length === 0
                  ? "No workflows yet"
                  : "No matching workflows"}
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Create a blank workflow or pick a starter template to connect
                forms, Stripe checkouts, and pipelines.
              </p>
              <div className="mt-5 flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => handleCreate()}
                  className="h-8 gap-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New workflow
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setTab("templates")}
                  className="h-8 text-xs"
                >
                  Browse templates
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border/70 bg-background/60">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 border-b border-border/60 bg-card/40 px-4 py-2.5 text-[11px] font-medium text-muted-foreground">
                <div className="col-span-5">Workflow</div>
                <div className="col-span-2">Trigger</div>
                <div className="col-span-2">Last run</div>
                <div className="col-span-1 text-center">Active</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-border/50">
                {filtered.map((item) => {
                  const trig =
                    TRIGGER_META[item.triggerType] || TRIGGER_META.MANUAL;
                  const TrigIcon = trig.icon;
                  return (
                    <div
                      key={item.id}
                      onClick={() =>
                        router.push(
                          `/subaccount/${subAccountId}/automations/${item.id}`
                        )
                      }
                      className="group grid cursor-pointer grid-cols-1 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-card/70 md:grid-cols-12 md:gap-4"
                    >
                      {/* Name & Description */}
                      <div className="min-w-0 md:col-span-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "h-2 w-2 shrink-0 rounded-full",
                              item.published
                                ? "bg-emerald-500"
                                : "bg-zinc-600"
                            )}
                          />
                          <p className="truncate text-[13.5px] font-medium text-foreground group-hover:text-primary transition-colors">
                            {item.name}
                          </p>
                          <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground/70">
                            {item.nodeCount} nodes
                          </span>
                        </div>
                        <p className="mt-0.5 truncate pl-4 text-xs text-muted-foreground/80">
                          {item.description ||
                            `Updated ${formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}`}
                        </p>
                      </div>

                      {/* Trigger */}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground md:col-span-2">
                        <TrigIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80" />
                        <span className="truncate">{trig.label}</span>
                      </div>

                      {/* Last Run */}
                      <div className="md:col-span-2">
                        {item.lastExecution ? (
                          <div className="flex items-center gap-1.5 text-xs tabular-nums">
                            {item.lastExecution.status === "SUCCESS" ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                            )}
                            <span className="font-mono text-[11.5px] text-foreground/90">
                              {formatDuration(item.lastExecution.durationMs)}
                            </span>
                            <span className="text-[11px] text-muted-foreground/70">
                              · {item.executionCount}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/60">
                            No runs yet
                          </span>
                        )}
                      </div>

                      {/* Active Switch */}
                      <div
                        className="flex md:justify-center md:col-span-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Switch
                          checked={item.published}
                          onCheckedChange={(checked) =>
                            handleToggle(item, checked)
                          }
                          aria-label={`Toggle ${item.name}`}
                          className="scale-90"
                        />
                      </div>

                      {/* Quiet Hover Actions */}
                      <div className="flex items-center justify-end gap-1 md:col-span-2">
                        <button
                          type="button"
                          title="Duplicate workflow"
                          onClick={(e) => handleDuplicate(e, item)}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-70 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete workflow"
                          onClick={(e) => handleDelete(e, item)}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-70 transition-all hover:bg-rose-500/10 hover:text-rose-400 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <ChevronRight className="ml-1 h-4 w-4 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EXECUTIONS TABLE */}
      {tab === "executions" && (
        <div className="overflow-hidden rounded-xl border border-border/70 bg-background/60">
          {initialExecutions.length === 0 ? (
            <div className="py-16 text-center text-xs text-muted-foreground">
              No executions recorded yet. Open a workflow and click{" "}
              <strong className="text-foreground">Execute</strong> to run a
              test.
            </div>
          ) : (
            <>
              <div className="hidden md:grid grid-cols-12 gap-4 border-b border-border/60 bg-card/40 px-4 py-2.5 text-[11px] font-medium text-muted-foreground">
                <div className="col-span-4">Workflow</div>
                <div className="col-span-2">Trigger</div>
                <div className="col-span-2">Steps</div>
                <div className="col-span-2">Duration</div>
                <div className="col-span-2 text-right">Time</div>
              </div>

              <div className="divide-y divide-border/50">
                {initialExecutions.map((exec) => {
                  const open = expandedExecId === exec.id;
                  const trig =
                    TRIGGER_META[exec.triggerType] || TRIGGER_META.MANUAL;
                  return (
                    <div key={exec.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedExecId(open ? null : exec.id)
                        }
                        className="grid w-full grid-cols-1 items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-card/60 md:grid-cols-12 md:gap-4"
                      >
                        <div className="flex min-w-0 items-center gap-2.5 md:col-span-4">
                          {exec.status === "SUCCESS" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <span className="truncate text-[13px] font-medium text-foreground">
                            {exec.automationName || "Workflow"}
                          </span>
                        </div>

                        <div className="text-xs text-muted-foreground md:col-span-2">
                          {trig.label}
                        </div>

                        <div className="font-mono text-xs text-muted-foreground tabular-nums md:col-span-2">
                          {exec.steps.length} steps
                        </div>

                        <div className="font-mono text-xs text-foreground/90 tabular-nums md:col-span-2">
                          {formatDuration(exec.durationMs)}
                        </div>

                        <div className="text-xs text-muted-foreground md:col-span-2 md:text-right">
                          {formatDistanceToNow(new Date(exec.createdAt), {
                            addSuffix: true,
                          })}
                        </div>
                      </button>

                      {open && (
                        <div className="border-t border-border/50 bg-card/40 px-4 py-3 space-y-2">
                          {exec.error && (
                            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                              {exec.error}
                            </p>
                          )}
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            {exec.steps.map((s) => (
                              <div
                                key={s.nodeId}
                                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-xs"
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
            </>
          )}
        </div>
      )}

      {/* TAB 3: CLEAN, RESTRAINED TEMPLATES */}
      {tab === "templates" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKFLOW_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-border/70 bg-background/60 p-5 transition-colors hover:border-border"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {tpl.nodes.length} steps
                  </span>
                </div>
                <h3 className="text-[14.5px] font-semibold tracking-tight text-foreground">
                  {tpl.name}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {tpl.description}
                </p>

                <ol className="pt-3 space-y-1.5 border-t border-border/50">
                  {tpl.nodes.map((n, idx) => (
                    <li
                      key={n.id}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <span className="font-mono text-[10px] text-muted-foreground/60 w-3">
                        {idx + 1}.
                      </span>
                      <span className="truncate text-foreground/85">
                        {n.data.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={creatingId !== null}
                onClick={() => handleCreate(tpl.id)}
                className="mt-5 h-8 w-full justify-between text-xs border-border/80 bg-card hover:border-primary/50 hover:text-primary"
              >
                <span>
                  {creatingId === tpl.id ? "Creating…" : "Use template"}
                </span>
                {creatingId === tpl.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
