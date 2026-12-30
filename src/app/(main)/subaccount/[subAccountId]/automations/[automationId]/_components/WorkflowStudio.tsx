"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  MiniMap,
  Node,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Loader2,
  Play,
  Plus,
  Save,
  Search,
  Terminal,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { v4 as uuid } from "uuid";
import {
  runAutomationTest,
  saveAutomationGraph,
  toggleAutomationPublished,
} from "@/lib/automations/actions";
import { autoLayoutGraph } from "@/lib/automations/layout";
import {
  CATEGORY_META,
  NODE_LIST,
  NODE_REGISTRY,
} from "@/lib/automations/node-registry";
import {
  AutomationExecutionSummary,
  NodeCategory,
  StoredWorkflowEdge,
  StoredWorkflowNode,
  WorkflowNodeData,
  WorkflowNodeKind,
  WorkspaceResources,
} from "@/lib/automations/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import WorkflowNodeComponent, { getNodeIcon } from "./WorkflowNode";
import WorkflowEdge from "./WorkflowEdge";
import NodeInspector from "./NodeInspector";

type AutomationPayload = {
  id: string;
  name: string;
  description: string;
  subAccountId: string;
  triggerType: string;
  published: boolean;
  nodes: StoredWorkflowNode[];
  edges: StoredWorkflowEdge[];
  executions: AutomationExecutionSummary[];
  updatedAt: string;
};

type Props = {
  subAccountId: string;
  initialAutomation: AutomationPayload;
  resources: WorkspaceResources;
};

const nodeTypes = { workflowNode: WorkflowNodeComponent };
const edgeTypes = { workflowEdge: WorkflowEdge };

function StudioInner({ subAccountId, initialAutomation, resources }: Props) {
  const reactFlow = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState(initialAutomation.name);
  const [published, setPublished] = useState(initialAutomation.published);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    initialAutomation.nodes as unknown as Node[]
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    initialAutomation.edges.map((e) => ({
      ...e,
      type: "workflowEdge",
    })) as unknown as Edge[]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialAutomation.nodes[0]?.id || null
  );
  const [paletteQuery, setPaletteQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Execution history & bottom debugger drawer
  const [executions, setExecutions] = useState<AutomationExecutionSummary[]>(
    initialAutomation.executions
  );
  const [activeExecId, setActiveExecId] = useState<string | null>(
    initialAutomation.executions[0]?.id || null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeExecution = useMemo(
    () => executions.find((e) => e.id === activeExecId) || executions[0] || null,
    [executions, activeExecId]
  );

  const selectedNode = useMemo(
    () =>
      (nodes.find((n) => n.id === selectedNodeId) as
        | StoredWorkflowNode
        | undefined) || null,
    [nodes, selectedNodeId]
  );

  const triggerVariables = useMemo(() => {
    const trigger = nodes.find(
      (n) =>
        NODE_REGISTRY[(n.data as WorkflowNodeData).kind]?.category === "trigger"
    );
    if (!trigger) return [];
    return (
      NODE_REGISTRY[(trigger.data as WorkflowNodeData).kind]?.sampleVariables ||
      []
    );
  }, [nodes]);

  const onConnect = useCallback(
    (connection: Connection) => {
      const label =
        connection.sourceHandle === "true"
          ? "True"
          : connection.sourceHandle === "false"
            ? "False"
            : undefined;
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id: `e-${uuid().slice(0, 8)}`,
            type: "workflowEdge",
            label,
          },
          eds
        )
      );
      setDirty(true);
    },
    [setEdges]
  );

  const addNodeToCanvas = useCallback(
    (kind: WorkflowNodeKind, dropPos?: { x: number; y: number }) => {
      const def = NODE_REGISTRY[kind];
      const newId = `n-${uuid().slice(0, 8)}`;

      let position = dropPos;
      if (!position) {
        const anchor =
          nodes.find((n) => n.id === selectedNodeId) || nodes[nodes.length - 1];
        position = anchor
          ? { x: anchor.position.x + 310, y: anchor.position.y }
          : { x: 140, y: 180 };
      }

      const newNode: Node = {
        id: newId,
        type: "workflowNode",
        position,
        data: {
          kind,
          label: def.label,
          config: JSON.parse(JSON.stringify(def.defaultConfig)),
        } as WorkflowNodeData,
      };

      setNodes((nds) => [...nds, newNode]);

      // Smart auto-connect from selected node if adding a non-trigger via click
      if (!dropPos && selectedNodeId && def.category !== "trigger") {
        const sourceNode = nodes.find((n) => n.id === selectedNodeId);
        const isSourceIf =
          sourceNode && (sourceNode.data as WorkflowNodeData).kind === "logic_if";
        setEdges((eds) => [
          ...eds,
          {
            id: `e-${uuid().slice(0, 8)}`,
            source: selectedNodeId,
            target: newId,
            sourceHandle: isSourceIf ? "true" : undefined,
            label: isSourceIf ? "True" : undefined,
            type: "workflowEdge",
          },
        ]);
      }

      setSelectedNodeId(newId);
      setDirty(true);
    },
    [nodes, selectedNodeId, setNodes, setEdges]
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await saveAutomationGraph({
        automationId: initialAutomation.id,
        subAccountId,
        name,
        nodes: nodes as unknown as StoredWorkflowNode[],
        edges: edges as unknown as StoredWorkflowEdge[],
        published,
      });
      setDirty(false);
      toast.success("Workflow saved");
    } catch {
      toast.error("Failed to save workflow");
    } finally {
      setSaving(false);
    }
  }, [initialAutomation.id, subAccountId, name, nodes, edges, published]);

  const handleToggleLive = async (next: boolean) => {
    setPublished(next);
    try {
      await toggleAutomationPublished(initialAutomation.id, subAccountId, next);
      toast.success(next ? "Workflow activated" : "Workflow paused");
    } catch {
      setPublished(!next);
      toast.error("Failed to toggle status");
    }
  };

  const handleTidyLayout = () => {
    const laidOut = autoLayoutGraph(
      nodes as unknown as StoredWorkflowNode[],
      edges as unknown as StoredWorkflowEdge[],
      "LR"
    );
    setNodes(laidOut as unknown as Node[]);
    setDirty(true);
    setTimeout(() => reactFlow.fitView({ padding: 0.2, duration: 300 }), 40);
  };

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedNode) return;
    const newId = `n-${uuid().slice(0, 8)}`;
    const copy: Node = {
      id: newId,
      type: "workflowNode",
      position: {
        x: selectedNode.position.x + 40,
        y: selectedNode.position.y + 110,
      },
      data: {
        kind: selectedNode.data.kind,
        label: `${selectedNode.data.label} (Copy)`,
        config: JSON.parse(JSON.stringify(selectedNode.data.config || {})),
      } as WorkflowNodeData,
    };
    setNodes((nds) => [...nds, copy]);
    setSelectedNodeId(newId);
    setDirty(true);
  }, [selectedNode, setNodes]);

  const handleDeleteSelected = useCallback(() => {
    if (!selectedNodeId) return;
    setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
    setEdges((eds) =>
      eds.filter(
        (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
      )
    );
    setSelectedNodeId(null);
    setDirty(true);
  }, [selectedNodeId, setNodes, setEdges]);

  const handleExecuteTest = async () => {
    setRunning(true);
    // Mark all nodes running visually
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, runtimeStatus: "running" },
      }))
    );

    // Parse sample payload from trigger node if present
    const triggerNode = nodes.find(
      (n) =>
        NODE_REGISTRY[(n.data as WorkflowNodeData).kind]?.category === "trigger"
    );
    let triggerPayload: Record<string, any> = {};
    if (triggerNode) {
      const raw = (triggerNode.data as WorkflowNodeData).config?.samplePayload;
      if (raw) {
        try {
          triggerPayload = JSON.parse(raw);
        } catch {
          toast.error("Invalid JSON in Trigger Test Payload");
          setRunning(false);
          return;
        }
      }
    }

    try {
      const result = await runAutomationTest({
        automationId: initialAutomation.id,
        subAccountId,
        triggerPayload,
        nodes: nodes as unknown as StoredWorkflowNode[],
        edges: edges as unknown as StoredWorkflowEdge[],
      });

      const stepMap = new Map(result.steps.map((s) => [s.nodeId, s]));

      // Stamp execution status onto canvas nodes
      setNodes((nds) =>
        nds.map((n) => {
          const step = stepMap.get(n.id);
          return {
            ...n,
            data: {
              ...n.data,
              runtimeStatus: step ? step.status : "idle",
              runtimeDurationMs: step?.durationMs,
              runtimeError: step?.error,
            },
          };
        })
      );

      // Animate edges along executed nodes
      setEdges((eds) =>
        eds.map((e) => {
          const srcStep = stepMap.get(e.source);
          const tgtStep = stepMap.get(e.target);
          const active =
            srcStep?.status === "success" &&
            tgtStep &&
            tgtStep.status !== "skipped";
          return { ...e, animated: Boolean(active) };
        })
      );

      setExecutions((prev) => [result, ...prev]);
      setActiveExecId(result.id);
      setDrawerOpen(true);

      if (result.status === "SUCCESS") {
        toast.success(`Executed ${result.steps.length} nodes in ${result.durationMs}ms`);
      } else {
        toast.error(result.error || "Execution finished with an error");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Test execution failed");
    } finally {
      setRunning(false);
    }
  };

  // Global Studio keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
        return;
      }
      if (isEditing) return;

      if (meta && e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleDuplicateSelected();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, handleDuplicateSelected]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData("application/projex-node") as WorkflowNodeKind;
      if (!kind || !NODE_REGISTRY[kind]) return;
      const position = reactFlow.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });
      addNodeToCanvas(kind, position);
    },
    [reactFlow, addNodeToCanvas]
  );

  const groupedPalette = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const groups: NodeCategory[] = ["trigger", "logic", "crm", "integration"];
    return groups
      .map((cat) => ({
        cat,
        items: NODE_LIST.filter(
          (n) =>
            n.category === cat &&
            (!q ||
              n.label.toLowerCase().includes(q) ||
              n.shortDesc.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [paletteQuery]);

  const selectedNodeStepLog = useMemo(
    () =>
      activeExecution?.steps.find((s) => s.nodeId === selectedNodeId) ||
      undefined,
    [activeExecution, selectedNodeId]
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-background px-3 select-none">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`/subaccount/${subAccountId}/automations`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Back to Automations Hub"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setDirty(true);
            }}
            aria-label="Workflow name"
            className="w-44 sm:w-64 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-foreground transition-colors hover:border-border/70 focus:border-primary focus:bg-card focus:outline-none"
          />

          {dirty && (
            <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-400">
              Unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 rounded-lg border border-border/80 bg-card px-2.5 py-1">
            <span className="font-mono text-[10px] uppercase text-muted-foreground">
              {published ? "Active" : "Paused"}
            </span>
            <Switch
              checked={published}
              onCheckedChange={handleToggleLive}
              aria-label="Toggle workflow active"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleTidyLayout}
            className="hidden md:inline-flex h-8 gap-1.5 px-2.5 text-xs border-border/80 bg-card"
            title="Auto-arrange nodes cleanly"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Tidy
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={running}
            onClick={handleExecuteTest}
            className="h-8 gap-1.5 px-3 text-xs border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
          >
            {running ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>Execute Workflow</span>
          </Button>

          <Button
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="h-8 gap-1.5 px-3 text-xs"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save</span>
          </Button>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Node Palette */}
        <aside className="hidden md:flex w-[256px] shrink-0 flex-col border-r border-border/80 bg-background select-none">
          <div className="border-b border-border/70 p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Search nodes…"
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
            {groupedPalette.map(({ cat, items }) => {
              const meta = CATEGORY_META[cat];
              return (
                <div key={cat} className="space-y-1.5">
                  <p className="px-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {meta.label}
                  </p>
                  <div className="space-y-1.5">
                    {items.map((item) => {
                      const Icon = getNodeIcon(item.kind);
                      return (
                        <div
                          key={item.kind}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              "application/projex-node",
                              item.kind
                            );
                            e.dataTransfer.effectAllowed = "move";
                          }}
                          onClick={() => addNodeToCanvas(item.kind)}
                          className="group flex cursor-grab active:cursor-grabbing items-center gap-2.5 rounded-xl border border-border/70 bg-card/70 p-2.5 transition-all hover:border-primary/50 hover:bg-card"
                        >
                          <div
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                              meta.badgeClass
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                              {item.label}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {item.shortDesc}
                            </p>
                          </div>
                          <Plus className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40 group-hover:text-primary" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Canvas + Bottom Execution Debugger */}
        <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
          <div ref={wrapperRef} className="relative flex-1 min-h-0">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={(changes) => {
                onNodesChange(changes);
                if (
                  Array.isArray(changes) &&
                  changes.some((c: { type?: string }) => c.type !== "select")
                ) {
                  setDirty(true);
                }
              }}
              onEdgesChange={(changes) => {
                onEdgesChange(changes);
                if (
                  Array.isArray(changes) &&
                  changes.some((c: { type?: string }) => c.type !== "select")
                ) {
                  setDirty(true);
                }
              }}
              onConnect={onConnect}
              onNodeClick={(_, node) => setSelectedNodeId(node.id)}
              onPaneClick={() => setSelectedNodeId(null)}
              onDrop={onDrop}
              onDragOver={onDragOver}
              snapToGrid
              snapGrid={[16, 16]}
              fitView
              fitViewOptions={{ padding: 0.25 }}
              deleteKeyCode={["Backspace", "Delete"]}
              proOptions={{ hideAttribution: true }}
              className="bg-background"
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1.2}
                color="hsl(var(--muted-foreground) / 0.25)"
              />
              <Controls className="!rounded-xl !border !border-border/80 !bg-card !shadow-lg [&>button]:!border-border/60 [&>button]:!bg-card [&>button]:!text-foreground [&>button:hover]:!bg-muted" />
              <MiniMap
                pannable
                zoomable
                nodeColor={(n) => {
                  const k = (n.data as WorkflowNodeData)?.kind;
                  const cat = NODE_REGISTRY[k]?.category || "crm";
                  return CATEGORY_META[cat].hex;
                }}
                maskColor="rgba(9, 9, 11, 0.72)"
                className="!rounded-xl !border !border-border/80 !bg-card/90 !shadow-lg"
              />
            </ReactFlow>
          </div>

          {/* Bottom Execution Debugger Drawer */}
          <div className="shrink-0 border-t border-border/80 bg-card/95">
            <div className="flex h-9 items-center justify-between px-3.5">
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="flex items-center gap-2 text-xs font-medium text-foreground"
              >
                <Terminal className="h-3.5 w-3.5 text-primary" />
                <span>Execution Log</span>
                {activeExecution && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-mono text-[10px]",
                      activeExecution.status === "SUCCESS"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-rose-500/15 text-rose-400"
                    )}
                  >
                    {activeExecution.status} · {activeExecution.durationMs}ms
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2">
                {executions.length > 0 && (
                  <select
                    value={activeExecution?.id || ""}
                    onChange={(e) => {
                      setActiveExecId(e.target.value);
                      setDrawerOpen(true);
                    }}
                    className="h-6 rounded border border-border bg-background px-2 font-mono text-[10px] text-muted-foreground"
                  >
                    {executions.map((ex, idx) => (
                      <option key={ex.id} value={ex.id}>
                        Run #{executions.length - idx} · {ex.status} (
                        {ex.durationMs}ms)
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen((prev) => !prev)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {drawerOpen ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {drawerOpen && (
              <div className="h-44 overflow-y-auto border-t border-border/70 p-3">
                {!activeExecution ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    Click <strong className="text-foreground">Execute Workflow</strong>{" "}
                    above to run a live test and inspect step-by-step output.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                    <div className="space-y-1.5 md:col-span-5">
                      {activeExecution.steps.map((step) => (
                        <button
                          key={step.nodeId}
                          type="button"
                          onClick={() => setSelectedNodeId(step.nodeId)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors",
                            selectedNodeId === step.nodeId
                              ? "border-primary/60 bg-primary/10"
                              : "border-border/60 bg-background/70 hover:bg-muted/40"
                          )}
                        >
                          <span className="flex items-center gap-1.5 truncate font-medium">
                            {step.status === "success" ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            ) : step.status === "error" ? (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-zinc-500" />
                            )}
                            <span className="truncate">{step.nodeLabel}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                            {step.durationMs}ms
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="md:col-span-7">
                      <pre className="h-36 overflow-auto rounded-xl border border-border/70 bg-zinc-950 p-3 font-mono text-[11px] text-emerald-300">
                        {JSON.stringify(
                          selectedNodeStepLog
                            ? {
                                node: selectedNodeStepLog.nodeLabel,
                                status: selectedNodeStepLog.status,
                                error: selectedNodeStepLog.error,
                                output: selectedNodeStepLog.output,
                              }
                            : activeExecution.triggerPayload,
                          null,
                          2
                        )}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Node Inspector */}
        <NodeInspector
          automationId={initialAutomation.id}
          node={selectedNode}
          resources={resources}
          lastStepLog={selectedNodeStepLog}
          triggerVariables={triggerVariables}
          onChangeLabel={(label) => {
            if (!selectedNodeId) return;
            setNodes((nds) =>
              nds.map((n) =>
                n.id === selectedNodeId
                  ? { ...n, data: { ...n.data, label } }
                  : n
              )
            );
            setDirty(true);
          }}
          onChangeConfig={(patch) => {
            if (!selectedNodeId) return;
            setNodes((nds) =>
              nds.map((n) =>
                n.id === selectedNodeId
                  ? {
                      ...n,
                      data: {
                        ...n.data,
                        config: {
                          ...((n.data as WorkflowNodeData).config || {}),
                          ...patch,
                        },
                      },
                    }
                  : n
              )
            );
            setDirty(true);
          }}
          onDuplicate={handleDuplicateSelected}
          onDelete={handleDeleteSelected}
        />
      </div>
    </div>
  );
}

export default function WorkflowStudio(props: Props) {
  return (
    <ReactFlowProvider>
      <StudioInner {...props} />
    </ReactFlowProvider>
  );
}
