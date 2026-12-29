"use client";

import React, { FocusEventHandler, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FunnelPage } from "@prisma/client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Laptop,
  Loader2,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { DeviceTypes, useEditor } from "@/providers/editor/editor-provider";
import { saveActivityLogsNotification, upsertFunnelPage } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  funnelId: string;
  funnelPageDetails: FunnelPage;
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
  subAccountId,
}: Props) {
  const router = useRouter();
  const { state, dispatch } = useEditor();
  const [saving, setSaving] = useState(false);
  const [pageName, setPageName] = useState(funnelPageDetails.name);

  useEffect(() => {
    dispatch({
      type: "SET_FUNNELPAGE_ID",
      payload: { funnelPageId: funnelPageDetails.id },
    });
  }, [funnelPageDetails.id, dispatch]);

  const handleSave = useCallback(async () => {
    setSaving(true);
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
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a funnel page | ${response?.name}`,
        subAccountId,
      });
      toast.success("Page saved");
    } catch {
      toast.error("Could not save page");
    } finally {
      setSaving(false);
    }
  }, [state.editor.elements, subAccountId, funnelPageDetails, pageName, funnelId]);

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
          target.isContentEditable);

      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
        return;
      }

      if (isEditingText) return;

      if (meta && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) dispatch({ type: "REDO" });
        else dispatch({ type: "UNDO" });
        return;
      }

      if (meta && e.key.toLowerCase() === "d") {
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
          state.editor.selectedElement.type !== "__body"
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
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-background px-3 select-none">
        {/* Left: Back + Inline Page Name + Path */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`/subaccount/${subAccountId}/funnels/${funnelId}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Back to Funnel Steps"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex min-w-0 items-center gap-2">
            <input
              value={pageName}
              onChange={(e) => setPageName(e.target.value)}
              onBlur={handleTitleBlur}
              aria-label="Page title"
              className="w-36 sm:w-44 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-foreground transition-colors hover:border-border/70 focus:border-primary focus:bg-card focus:outline-none"
            />
            <span className="hidden md:inline-flex rounded-md border border-border/70 bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              /{funnelPageDetails.pathName || ""}
            </span>
          </div>
        </div>

        {/* Center: Smooth Device Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-card p-0.5">
          {DEVICES.map((d) => {
            const Icon = d.icon;
            const active = state.editor.device === d.id;
            return (
              <Tooltip key={d.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: "CHANGE_DEVICE",
                        payload: { device: d.id },
                      })
                    }
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all duration-150",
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
    </TooltipProvider>
  );
}
