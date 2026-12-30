"use client";

import React, { useMemo } from "react";
import { ChevronRight } from "lucide-react";
import {
  findElementPath,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";

export default function EditorBreadcrumbBar() {
  const { state, dispatch } = useEditor();
  const isLiveOrPreview = state.editor.previewMode || state.editor.liveMode;

  const breadcrumbs = useMemo(
    () =>
      !isLiveOrPreview && state.editor.selectedElement.id
        ? findElementPath(state.editor.elements, state.editor.selectedElement.id)
        : [],
    [isLiveOrPreview, state.editor.elements, state.editor.selectedElement.id]
  );

  if (isLiveOrPreview) return null;

  return (
    <div
      data-testid="editor-breadcrumbs"
      className="flex h-7 shrink-0 items-center justify-between gap-3 border-t border-border/80 bg-background px-3 text-[11px] select-none"
    >
      <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
        {breadcrumbs.length > 0 ? (
          breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.id}>
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: "CHANGE_CLICKED_ELEMENT",
                      payload: { elementDetails: crumb },
                    })
                  }
                  className={cn(
                    "whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors",
                    isLast
                      ? "bg-primary/15 font-semibold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {crumb.name || crumb.type}
                </button>
                {!isLast && (
                  <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
                )}
              </React.Fragment>
            );
          })
        ) : (
          <span className="font-mono text-[10px] text-muted-foreground/70">
            Click any element to inspect · Right-click for quick actions
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {state.editor.selectedIds.length >= 2 && (
          <div className="flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-[10px]">
            <span className="font-mono font-medium text-primary">
              {state.editor.selectedIds.length} selected
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: "GROUP_SELECTED" })}
              className="rounded bg-primary px-1.5 py-0.5 font-medium text-primary-foreground hover:bg-primary/90"
            >
              Group
            </button>
          </div>
        )}
        <span className="hidden sm:inline shrink-0 font-mono text-[10px] text-muted-foreground">
          {state.editor.device} · {Math.round(state.editor.zoom * 100)}%
        </span>
      </div>
    </div>
  );
}
