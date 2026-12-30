"use client";

import React, {
  FocusEventHandler,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FunnelPage } from "@prisma/client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Code2,
  Eye,
  EyeOff,
  Globe,
  Grid,
  History,
  Laptop,
  Loader2,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { createFunnelPageSnapshot } from "@/lib/editor-page-actions";
import EditorPowerModals, { PowerModalTab } from "./EditorPowerModals";
import EditorSymbolsTokensModal from "./EditorSymbolsTokensModal";
import EditorAiModal from "./EditorAiModal";
import { Sparkles, Wand2 } from "lucide-react";
import {
  DeviceTypes,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { saveActivityLogsNotification, upsertFunnelPage } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type PageOption = {
  id: string;
  name: string;
  pathName: string;
  order: number;
};

type Props = {
  funnelId: string;
  funnelPageDetails: FunnelPage;
  funnelPages?: PageOption[];
  subAccountId: string;
};

const DEVICES: {
  id: DeviceTypes;
  label: string;
  width: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "Desktop", label: "Desktop", width: "100%", icon: Laptop },
  { id: "Tablet", label: "Tablet", width: "768px", icon: Tablet },
  { id: "Mobile", label: "Mobile", width: "390px", icon: Smartphone },
];

export default function FunnelEditorNavigation({
  funnelId,
  funnelPageDetails,
  funnelPages = [],
  subAccountId,
}: Props) {
  const router = useRouter();
  const { state, dispatch } = useEditor();
  const [saving, setSaving] = useState(false);
  const [pageName, setPageName] = useState(funnelPageDetails.name);
  const [powerTab, setPowerTab] = useState<PowerModalTab>(null);
  const [symbolsOpen, setSymbolsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    dispatch({
      type: "SET_FUNNELPAGE_ID",
      payload: { funnelPageId: funnelPageDetails.id },
    });
  }, [funnelPageDetails.id, dispatch]);

  const handleSave = useCallback(
    async (silent = false) => {
      setSaving(true);
      const saveRevision = state.editor.revision;
      const content = JSON.stringify(state.editor.elements);
      try {
        const response = await upsertFunnelPage(
          subAccountId,
          {
            ...funnelPageDetails,
            name: pageName || funnelPageDetails.name,
            content,
          },
          funnelId
        );
        dispatch({ type: "MARK_SAVED", payload: { revision: saveRevision } });
        if (!silent) {
          await Promise.allSettled([
            createFunnelPageSnapshot({
              pageId: funnelPageDetails.id,
              content,
              label: `Saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
            }),
            saveActivityLogsNotification({
              agencyId: undefined,
              description: `Updated a funnel page | ${response?.name}`,
              subAccountId,
            }),
          ]);
          toast.success("Page saved");
        }
      } catch {
        if (!silent) toast.error("Could not save page");
      } finally {
        setSaving(false);
      }
    },
    [
      state.editor.elements,
      subAccountId,
      funnelPageDetails,
      pageName,
      funnelId,
      dispatch,
    ]
  );

  // Debounced autosave 2.5s after any edit
  useEffect(() => {
    if (!state.editor.dirty || state.editor.previewMode) return;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      handleSave(true);
    }, 2500);
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [state.editor.dirty, state.editor.elements, state.editor.previewMode, handleSave]);

  const handleTitleBlur: FocusEventHandler<HTMLInputElement> = async (e) => {
    const val = e.target.value.trim();
    if (!val || val === funnelPageDetails.name) return;
    await upsertFunnelPage(
      subAccountId,
      {
        id: funnelPageDetails.id,
        name: val,
        order: funnelPageDetails.order,
      },
      funnelId
    );
    toast.success("Renamed page");
    router.refresh();
  };

  const handleTogglePreview = useCallback(() => {
    dispatch({ type: "TOGGLE_PREVIEW_MODE" });
    dispatch({ type: "TOGGLE_LIVE_MODE" });
  }, [dispatch]);

  const canUndo = state.history.currentIndex > 0;
  const canRedo = state.history.currentIndex < state.history.history.length - 1;

  // Global studio keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      const meta = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (meta && key === "s") {
        e.preventDefault();
        handleSave(false);
        return;
      }

      if (isEditingText) return;

      if (meta && key === "e") {
        e.preventDefault();
        dispatch({ type: "TOGGLE_WIREFRAME" });
        return;
      }

      if (meta && e.altKey && key === "c") {
        if (state.editor.selectedElement.id) {
          e.preventDefault();
          dispatch({
            type: "COPY_STYLES",
            payload: {
              styles: getEffectiveStyles(
                state.editor.selectedElement,
                state.editor.device
              ),
            },
          });
          toast.success("Copied styles");
        }
        return;
      }

      if (meta && e.altKey && key === "v") {
        if (
          state.editor.selectedElement.id &&
          state.editor.clipboardStyles
        ) {
          e.preventDefault();
          dispatch({
            type: "PASTE_STYLES",
            payload: { elementId: state.editor.selectedElement.id },
          });
          toast.success("Pasted styles");
        }
        return;
      }

      if (meta && !e.altKey && key === "c") {
        if (
          state.editor.selectedElement.id &&
          state.editor.selectedElement.type !== "__body"
        ) {
          e.preventDefault();
          dispatch({
            type: "COPY_ELEMENT",
            payload: { element: state.editor.selectedElement },
          });
          toast.success("Copied element");
        }
        return;
      }

      if (meta && !e.altKey && key === "v") {
        if (state.editor.clipboardElement) {
          e.preventDefault();
          dispatch({ type: "PASTE_ELEMENT" });
          toast.success("Pasted element");
        }
        return;
      }

      if (meta && key === "z") {
        e.preventDefault();
        if (e.shiftKey) dispatch({ type: "REDO" });
        else dispatch({ type: "UNDO" });
        return;
      }

      if (meta && key === "d") {
        if (
          state.editor.selectedElement.id &&
          state.editor.selectedElement.type !== "__body"
        ) {
          e.preventDefault();
          dispatch({
            type: "DUPLICATE_ELEMENT",
            payload: { elementId: state.editor.selectedElement.id },
          });
        }
        return;
      }

      if (e.key === "Backspace" || e.key === "Delete") {
        if (
          state.editor.selectedElement.id &&
          state.editor.selectedElement.type !== "__body" &&
          !state.editor.selectedElement.locked
        ) {
          e.preventDefault();
          dispatch({
            type: "DELETE_ELEMENT",
            payload: { elementDetails: state.editor.selectedElement },
          });
        }
        return;
      }

      if (e.key === "Escape") {
        if (state.editor.previewMode) {
          handleTogglePreview();
        } else {
          dispatch({ type: "CHANGE_CLICKED_ELEMENT", payload: {} });
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    dispatch,
    handleSave,
    handleTogglePreview,
    state.editor.previewMode,
    state.editor.selectedElement,
    state.editor.device,
    state.editor.clipboardStyles,
    state.editor.clipboardElement,
  ]);

  if (state.editor.previewMode) {
    return (
      <div className="fixed top-4 right-4 z-[100] flex items-center gap-2 rounded-full border border-border/80 bg-card/95 px-3 py-1.5 shadow-xl backdrop-blur-md">
        <span className="font-mono text-[11px] text-muted-foreground">
          Preview Mode
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={handleTogglePreview}
          className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
        >
          <EyeOff className="h-3.5 w-3.5" />
          Exit Preview
        </Button>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={150}>
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-background px-3 select-none">
        {/* Left: Back + Page Switcher + Inline Page Name */}
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/subaccount/${subAccountId}/funnels/${funnelId}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Back to Funnel Steps"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          {funnelPages.length > 1 && (
            <select
              aria-label="Switch funnel page"
              data-testid="page-switcher"
              value={funnelPageDetails.id}
              onChange={(e) =>
                router.push(
                  `/subaccount/${subAccountId}/funnels/${funnelId}/editor/${e.target.value}`
                )
              }
              className="hidden sm:block h-8 max-w-[140px] rounded-lg border border-border/80 bg-card px-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
            >
              {funnelPages.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  {idx + 1}. {p.name}
                </option>
              ))}
            </select>
          )}

          <div className="flex min-w-0 items-center gap-2">
            <input
              value={pageName}
              onChange={(e) => setPageName(e.target.value)}
              onBlur={handleTitleBlur}
              aria-label="Page title"
              className="w-28 sm:w-36 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-foreground transition-colors hover:border-border/70 focus:border-primary focus:bg-card focus:outline-none"
            />
            <span className="hidden xl:inline-flex items-center gap-1 rounded-md border border-border/70 bg-card px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              {saving ? (
                <>
                  <Loader2 className="h-2.5 w-2.5 animate-spin text-primary" />
                  Saving…
                </>
              ) : state.editor.dirty ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Unsaved
                </>
              ) : (
                <>
                  <Check className="h-2.5 w-2.5 text-emerald-400" />
                  Saved
                </>
              )}
            </span>
          </div>
        </div>

        {/* Center: Smooth Device Switcher + Zoom + Wireframe */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 rounded-lg border border-border/80 bg-card p-0.5">
            {DEVICES.map((d) => {
              const Icon = d.icon;
              const active = state.editor.device === d.id;
              return (
                <Tooltip key={d.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      data-testid={`device-${d.id.toLowerCase()}`}
                      onClick={() =>
                        dispatch({
                          type: "CHANGE_DEVICE",
                          payload: { device: d.id },
                        })
                      }
                      className={cn(
                        "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-all duration-150",
                        active
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden lg:inline font-mono text-[10px]">
                        {d.width}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {d.label} ({d.width})
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>

          <select
            aria-label="Canvas zoom"
            value={String(state.editor.zoom)}
            onChange={(e) =>
              dispatch({
                type: "SET_ZOOM",
                payload: { zoom: Number(e.target.value) },
              })
            }
            className="hidden md:block h-8 rounded-lg border border-border/80 bg-card px-2 font-mono text-[11px] text-muted-foreground focus:border-primary focus:outline-none"
          >
            <option value="0.75">75%</option>
            <option value="0.9">90%</option>
            <option value="1">100%</option>
          </select>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                data-testid="toggle-wireframe"
                onClick={() => dispatch({ type: "TOGGLE_WIREFRAME" })}
                className={cn(
                  "hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                  state.editor.wireframeMode
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/80 bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Wireframe Outlines (⌘E)</TooltipContent>
          </Tooltip>
        </div>

        {/* Right: Undo/Redo, Preview, Save */}
        <div className="flex items-center gap-1.5">
          <div className="hidden sm:flex items-center rounded-lg border border-border/70 bg-card p-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={() => dispatch({ type: "UNDO" })}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Undo (⌘Z)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled={!canRedo}
                  onClick={() => dispatch({ type: "REDO" })}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Redo (⌘⇧Z)</TooltipContent>
            </Tooltip>
          </div>

          <div className="hidden lg:flex items-center rounded-lg border border-border/70 bg-card p-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-testid="open-seo-modal"
                  onClick={() => setPowerTab("seo")}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Globe className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">SEO &amp; Custom Code</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-testid="open-history-modal"
                  onClick={() => setPowerTab("history")}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <History className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Version History</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-testid="open-export-modal"
                  onClick={() => setPowerTab("export")}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Code2 className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Export HTML</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-testid="open-ai-modal"
                  aria-label="AI Section Generator"
                  onClick={() => setAiOpen(true)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">AI Generator</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-testid="open-symbols-modal"
                  aria-label="Symbols and Design Tokens"
                  onClick={() => setSymbolsOpen(true)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Symbols &amp; Tokens</TooltipContent>
            </Tooltip>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleTogglePreview}
            className="h-8 gap-1.5 px-2.5 text-xs border-border/80 bg-card"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Button>

          <Button
            size="sm"
            disabled={saving}
            onClick={() => handleSave(false)}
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

      <EditorPowerModals
        openTab={powerTab}
        onClose={() => setPowerTab(null)}
        onSwitchTab={(t) => setPowerTab(t)}
        subAccountId={subAccountId}
        funnelId={funnelId}
        funnelPageDetails={funnelPageDetails}
      />
      <EditorSymbolsTokensModal
        open={symbolsOpen}
        onOpenChange={setSymbolsOpen}
      />
      <EditorAiModal
        open={aiOpen}
        onOpenChange={setAiOpen}
        subAccountId={subAccountId}
      />
    </TooltipProvider>
  );
}
