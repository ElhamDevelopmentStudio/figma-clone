"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Background,
  BackgroundVariant,
  Connection,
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
  GripVertical,
  LayoutGrid,
  Loader2,
  Maximize2,
  Minus,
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

const CATEGORY_FILTERS: { id: "all" | NodeCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trigger", label: "Triggers" },
  { id: "logic", label: "Logic" },
  { id: "crm", label: "CRM" },
  { id: "integration", label: "Apps" },
];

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
  const [activeCategory, setActiveCategory] = useState<"all" | NodeCategory>(
    "all"
  );
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [dryRun, setDryRun] = useState(true);
  const [dirty, setDirty] = useState(false);

  // Canvas Undo / Redo snapshot stack
  const [undoStack, setUndoStack] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);

  const pushSnapshot = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-29),
      { nodes: reactFlow.getNodes(), edges: reactFlow.getEdges() },
    ]);
    setRedoStack([]);
  }, [reactFlow]);

  const handleUndoCanvas = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [
        ...r,
        { nodes: reactFlow.getNodes(), edges: reactFlow.getEdges() },
      ]);
      setNodes(last.nodes);
      setEdges(last.edges);
      setDirty(true);
      return prev.slice(0, -1);
    });
  }, [reactFlow, setNodes, setEdges]);

  const handleRedoCanvas = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setUndoStack((u) => [
        ...u,
        { nodes: reactFlow.getNodes(), edges: reactFlow.getEdges() },
      ]);
      setNodes(last.nodes);
      setEdges(last.edges);
      setDirty(true);
      return prev.slice(0, -1);
    });
  }, [reactFlow, setNodes, setEdges]);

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
          ? { x: anchor.position.x + 340, y: anchor.position.y }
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
        nodes: reactFlow.getNodes() as unknown as StoredWorkflowNode[],
        edges: reactFlow.getEdges() as unknown as StoredWorkflowEdge[],
        published,
      });
      setDirty(false);
      toast.success("Workflow saved");
    } catch {
      toast.error("Failed to save workflow");
    } finally {
      setSaving(false);
    }
  }, [initialAutomation.id, subAccountId, name, published, reactFlow]);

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
    setTimeout(() => reactFlow.fitView({ padding: 0.22, duration: 300 }), 40);
  };

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedNode) return;
    pushSnapshot();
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
    pushSnapshot();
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
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, runtimeStatus: "running" },
      }))
    );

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
        nodes: reactFlow.getNodes() as unknown as StoredWorkflowNode[],
        edges: reactFlow.getEdges() as unknown as StoredWorkflowEdge[],
        dryRun,
      });

      const stepMap = new Map(result.steps.map((s) => [s.nodeId, s]));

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
        toast.success(
          `${dryRun ? "Dry-run simulated" : "Executed"} ${result.steps.length} nodes in ${result.durationMs}ms`
        );
      } else {
        toast.error(result.error || "Execution finished with an error");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Test execution failed");
    } finally {
      setRunning(false);
    }
  };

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
    const onExternalDirty = () => setDirty(true);
    window.addEventListener("projex:workflow-dirty", onExternalDirty);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("projex:workflow-dirty", onExternalDirty);
    };
  }, [handleSave, handleDuplicateSelected]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData(
        "application/projex-node"
      ) as WorkflowNodeKind;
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
    const groups: NodeCategory[] =
      activeCategory === "all"
        ? ["trigger", "logic", "crm", "integration"]
        : [activeCategory];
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
  }, [paletteQuery, activeCategory]);

  const selectedNodeStepLog = useMemo(
    () =>
      activeExecution?.steps.find((s) => s.nodeId === selectedNodeId) ||
      undefined,
    [activeExecution, selectedNodeId]
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground overflow-hidden">
      {/* Sleek Studio Header */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/95 px-3.5 backdrop-blur-md select-none">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/subaccount/${subAccountId}/automations`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Back to Automations Hub"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <span className="hidden sm:inline text-xs text-muted-foreground/70">
            Automations
          </span>
          <span className="hidden sm:inline text-xs text-muted-foreground/40">
            /
          </span>

          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setDirty(true);
            }}
            aria-label="Workflow name"
            className="w-44 sm:w-64 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-[13.5px] font-semibold tracking-tight text-foreground transition-colors hover:border-border/70 focus:border-primary focus:bg-card focus:outline-none"
          />

          {dirty && (
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-border/70 bg-card/70 pl-2.5 pr-1.5 py-1">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                published ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
              )}
            />
            <span className="font-mono text-[10px] font-medium text-muted-foreground">
              {published ? "Active" : "Paused"}
            </span>
            <Switch
              checked={published}
              onCheckedChange={handleToggleLive}
              aria-label="Toggle workflow active"
              className="scale-75"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="h-8 gap-1.5 px-3 text-xs border-border/80 bg-card hover:bg-muted"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save</span>
          </Button>

          <div className="hidden md:flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={undoStack.length === 0}
              onClick={handleUndoCanvas}
              aria-label="Undo workflow change"
              className="h-8 px-2 text-xs border-border/80 bg-card"
            >
              Undo
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={redoStack.length === 0}
              onClick={handleRedoCanvas}
              aria-label="Redo workflow change"
              className="h-8 px-2 text-xs border-border/80 bg-card"
            >
              Redo
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setDryRun((v) => !v)}
            aria-pressed={dryRun}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
              dryRun
                ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
                : "border-border/80 bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            <span>{dryRun ? "Dry-Run: ON" : "Dry-Run: OFF"}</span>
          </button>

          <Button
            size="sm"
            disabled={running}
            onClick={handleExecuteTest}
            className="h-8 gap-1.5 px-3.5 text-xs font-medium shadow-sm shadow-primary/20"
          >
            {running ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3 w-3 fill-current" />
            )}
            <span>{dryRun ? "Simulate" : "Execute"}</span>
          </Button>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Side Rail — Airy Linear/Raycast-style Node Library */}
        <aside className="hidden md:flex w-[264px] shrink-0 flex-col border-r border-border/70 bg-background/95 select-none">
          <div className="space-y-2.5 border-b border-border/60 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Search nodes…"
                className="h-8 rounded-lg border-border/70 bg-card/60 pl-8 text-xs placeholder:text-muted-foreground/60"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {CATEGORY_FILTERS.map((f) => {
                const active = activeCategory === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveCategory(f.id)}
                    className={cn(
                      "rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
            {groupedPalette.map(({ cat, items }) => {
              const meta = CATEGORY_META[cat];
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center gap-1.5 px-2 pb-1">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: meta.hex }}
                    />
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground/75">
                      {meta.label}
                    </p>
                  </div>

                  <div className="space-y-0.5">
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
                          className="group flex cursor-grab active:cursor-grabbing items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-muted/55"
                        >
                          <div
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10"
                            style={{
                              background: `linear-gradient(145deg, ${meta.hex}22 0%, ${meta.hex}08 100%)`,
                              color: meta.hex,
                            }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-medium text-foreground/90 group-hover:text-foreground">
                              {item.label}
                            </p>
                            <p className="truncate text-[10.5px] text-muted-foreground/75">
                              {item.shortDesc}
                            </p>
                          </div>

                          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <GripVertical className="h-3.5 w-3.5 text-muted-foreground/60" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border/60 px-3 py-2 text-[10.5px] text-muted-foreground/75">
            Drag onto canvas or click to append
          </div>
        </aside>

        {/* Center Canvas + Floating Glass HUD + Bottom Debugger */}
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
                gap={22}
                size={1.25}
                color="hsl(var(--muted-foreground) / 0.22)"
              />
              <MiniMap
                pannable
                zoomable
                nodeColor={(n) => {
                  const k = (n.data as WorkflowNodeData)?.kind;
                  const cat = NODE_REGISTRY[k]?.category || "crm";
                  return CATEGORY_META[cat].hex;
                }}
                maskColor="rgba(9, 9, 11, 0.72)"
                className="!bottom-4 !right-4 !rounded-xl !border !border-border/70 !bg-card/85 !shadow-xl backdrop-blur-md"
              />
            </ReactFlow>

            {/* Floating Bottom-Center Glass Canvas HUD (Figma / n8n v2 style) */}
            <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 -translate-x-1/2 flex items-center gap-0.5 rounded-full border border-border/80 bg-card/90 p-1 shadow-xl shadow-black/30 backdrop-blur-md">
              <button
                type="button"
                onClick={() => reactFlow.zoomOut({ duration: 200 })}
                title="Zoom out"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => reactFlow.zoomIn({ duration: 200 })}
                title="Zoom in"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => reactFlow.fitView({ padding: 0.22, duration: 250 })}
                title="Fit to screen"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-border/80" />

              <button
                type="button"
                onClick={handleTidyLayout}
                title="Auto-tidy layout"
                className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-primary" />
                <span>Tidy</span>
              </button>
            </div>
          </div>

          {/* Bottom Execution Debugger Drawer */}
          <div className="shrink-0 border-t border-border/70 bg-card/95 backdrop-blur-md">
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
                    className="h-6 rounded-md border border-border/80 bg-background px-2 font-mono text-[10px] text-muted-foreground"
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
                    Click <strong className="text-foreground">Execute</strong>{" "}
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
