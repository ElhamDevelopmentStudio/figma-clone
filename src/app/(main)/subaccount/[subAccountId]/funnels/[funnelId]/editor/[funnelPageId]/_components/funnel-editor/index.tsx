"use client";

import { getFunnelPageDetails } from "@/lib/queries";
import { PREBUILT_BLOCKS } from "@/lib/editor-blocks";
import { compileEditorCss } from "@/lib/editor-css";
import {
  findElementPath,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { ChevronRight, LayoutTemplate, Plus } from "lucide-react";
import React, { useEffect, useMemo } from "react";
import Recursive from "./funnel-editor-components/Recursive";

type Props = { funnelPageId: string; liveMode?: boolean };

const FunnelEditor = ({ funnelPageId, liveMode }: Props) => {
  const { dispatch, state, pageDetails } = useEditor();

  useEffect(() => {
    if (liveMode) {
      dispatch({
        type: "TOGGLE_LIVE_MODE",
        payload: { value: true },
      });
    }
  }, [liveMode, dispatch]);

  useEffect(() => {
    if (pageDetails?.id === funnelPageId && !liveMode) return;
    const fetchData = async () => {
      const response = await getFunnelPageDetails(funnelPageId);
      if (!response) return;

      let parsed: any = "";
      if (response.content) {
        try {
          parsed = JSON.parse(response.content);
        } catch {
          parsed = "";
        }
      }

      dispatch({
        type: "LOAD_DATA",
        payload: {
          elements: parsed,
          withLive: !!liveMode,
        },
      });
    };
    fetchData();
  }, [funnelPageId, liveMode, dispatch, pageDetails?.id]);

  const handleClick = () => {
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: {},
    });
  };

  const isLiveOrPreview = state.editor.previewMode || state.editor.liveMode;

  const compiledCss = useMemo(
    () => compileEditorCss(state.editor.elements, isLiveOrPreview),
    [state.editor.elements, isLiveOrPreview]
  );

  const breadcrumbs = useMemo(
    () =>
      !isLiveOrPreview && state.editor.selectedElement.id
        ? findElementPath(state.editor.elements, state.editor.selectedElement.id)
        : [],
    [isLiveOrPreview, state.editor.elements, state.editor.selectedElement.id]
  );

  const bodyEl = state.editor.elements[0];
  const isEmpty =
    !isLiveOrPreview &&
    bodyEl &&
    Array.isArray(bodyEl.content) &&
    bodyEl.content.length === 0;

  return (
    <div className="relative flex w-full flex-col items-center">
      {compiledCss && (
        <style dangerouslySetInnerHTML={{ __html: compiledCss }} />
      )}

      <div
        onClick={handleClick}
        style={
          !isLiveOrPreview && state.editor.zoom !== 1
            ? {
                transform: `scale(${state.editor.zoom})`,
                transformOrigin: "top center",
              }
            : undefined
        }
        className={cn(
          "relative min-h-full bg-white text-zinc-950 transition-[width,border-radius,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isLiveOrPreview
            ? "w-full min-h-screen rounded-none shadow-none"
            : "h-fit min-h-[calc(100vh-112px)] rounded-xl border border-border/80 shadow-2xl shadow-black/25",
          !isLiveOrPreview &&
            state.editor.device === "Desktop" &&
            "w-full max-w-[1200px]",
          state.editor.device === "Tablet" && "w-[768px]",
          state.editor.device === "Mobile" && "w-[390px]"
        )}
      >
        {isEmpty && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-emerald-600">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              Start building your page
            </h3>
            <p className="mt-1 max-w-sm text-xs text-zinc-500">
              Drop a ready-made section in one click, or drag any block from the
              left panel.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {PREBUILT_BLOCKS.slice(0, 4).map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: "ADD_ELEMENT",
                      payload: {
                        containerId: "__body",
                        elementDetails: block.create(),
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 shadow-sm transition-all hover:border-emerald-500 hover:text-emerald-700 active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5 text-emerald-600" />
                  {block.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(state.editor.elements) &&
          state.editor.elements.map((childElement) => (
            <Recursive key={childElement.id} element={childElement} />
          ))}
      </div>

      {/* Bottom Breadcrumb Path Bar (Edit Mode) */}
      {!isLiveOrPreview && breadcrumbs.length > 0 && (
        <div
          data-testid="editor-breadcrumbs"
          className="sticky bottom-3 z-40 mt-4 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border/80 bg-card/95 px-3 py-1.5 text-[11px] shadow-xl backdrop-blur-md"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.id}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch({
                      type: "CHANGE_CLICKED_ELEMENT",
                      payload: { elementDetails: crumb },
                    });
                  }}
                  className={cn(
                    "whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10.5px] transition-colors",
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
          })}
        </div>
      )}
    </div>
  );
};

export default FunnelEditor;
