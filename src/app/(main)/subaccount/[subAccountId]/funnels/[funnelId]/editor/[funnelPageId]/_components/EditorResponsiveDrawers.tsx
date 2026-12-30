"use client";

import React, { useState } from "react";
import { Layers, SlidersHorizontal, X } from "lucide-react";
import StudioLeftPanel from "./StudioLeftPanel";
import StudioInspector from "./StudioInspector";

export default function EditorResponsiveDrawers({
  subAccountId,
  funnelPages,
}: {
  subAccountId: string;
  funnelPages: { id: string; name: string; pathName: string; order: number }[];
}) {
  const [openDrawer, setOpenDrawer] = useState<"left" | "right" | null>(null);

  return (
    <>
      {/* Floating triggers visible only when panels collapse (<md / <xl) */}
      <div className="fixed bottom-12 right-4 z-40 flex items-center gap-2 xl:hidden">
        <button
          type="button"
          onClick={() => setOpenDrawer("left")}
          aria-label="Open Blocks and Layers drawer"
          className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-foreground shadow-lg hover:border-primary"
        >
          <Layers className="h-3.5 w-3.5 text-primary" />
          Blocks
        </button>
        <button
          type="button"
          onClick={() => setOpenDrawer("right")}
          aria-label="Open Inspector drawer"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-foreground shadow-lg hover:border-primary"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
          Inspector
        </button>
      </div>

      {openDrawer && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-[1px]"
          onClick={() => setOpenDrawer(null)}
        >
          {openDrawer === "left" ? (
            <div
              className="relative flex h-full w-[280px] max-w-[85vw] flex-col bg-background shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close Blocks drawer"
                onClick={() => setOpenDrawer(null)}
                className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <StudioLeftPanel
                subAccountId={subAccountId}
                className="flex h-full w-full border-r-0"
              />
            </div>
          ) : (
            <div
              className="relative ml-auto flex h-full w-[308px] max-w-[90vw] flex-col bg-background shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close Inspector drawer"
                onClick={() => setOpenDrawer(null)}
                className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <StudioInspector
                funnelPages={funnelPages}
                className="flex h-full w-full border-l-0"
              />
            </div>
          )}
        </div>
      )}
    </>
  );
}
