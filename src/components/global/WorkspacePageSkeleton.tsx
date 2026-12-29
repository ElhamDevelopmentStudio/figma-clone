import React from "react";

export function WorkspacePageSkeleton() {
  return (
    <div className="h-full w-full overflow-y-auto px-5 py-6 md:px-8 md:py-7 animate-in fade-in duration-150">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Page Header Skeleton */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
          <div className="space-y-2.5">
            <div className="h-3 w-24 rounded-md bg-muted/80 animate-pulse" />
            <div className="h-7 w-56 rounded-lg bg-muted animate-pulse" />
            <div className="h-3.5 w-72 max-w-full rounded-md bg-muted/60 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-28 rounded-lg bg-muted/80 animate-pulse" />
            <div className="h-9 w-32 rounded-lg bg-primary/20 animate-pulse" />
          </div>
        </div>

        {/* KPI Strip Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-border/70 bg-background/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-3 w-20 rounded bg-muted/80 animate-pulse" />
                <div className="h-7 w-7 rounded-lg bg-muted/70 animate-pulse" />
              </div>
              <div className="h-7 w-28 rounded-md bg-muted animate-pulse" />
              <div className="h-2.5 w-36 rounded bg-muted/50 animate-pulse" />
            </div>
          ))}
        </div>

        {/* Main Content Surface Skeleton */}
        <div className="rounded-2xl border border-border/70 bg-background/60 p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="h-9 w-64 max-w-full rounded-lg bg-muted/70 animate-pulse" />
            <div className="h-8 w-24 rounded-lg bg-muted/60 animate-pulse" />
          </div>

          <div className="divide-y divide-border/50">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-muted/80 animate-pulse" />
                  <div className="space-y-2 flex-1 max-w-md">
                    <div className="h-3.5 w-44 rounded bg-muted animate-pulse" />
                    <div className="h-2.5 w-28 rounded bg-muted/60 animate-pulse" />
                  </div>
                </div>
                <div className="hidden sm:block h-6 w-20 rounded-full bg-muted/60 animate-pulse" />
                <div className="h-8 w-16 rounded-lg bg-muted/70 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EditorLoadingSkeleton() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background overflow-hidden animate-in fade-in duration-150">
      {/* Top Studio Bar */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border/80 bg-background px-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
          <div className="h-4 w-32 rounded bg-muted animate-pulse" />
        </div>
        <div className="h-8 w-44 rounded-lg bg-muted/70 animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 rounded-lg bg-muted/70 animate-pulse" />
          <div className="h-8 w-20 rounded-lg bg-primary/25 animate-pulse" />
        </div>
      </div>

      {/* 3-Pane Studio Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Panel */}
        <div className="hidden md:flex w-[272px] shrink-0 flex-col border-r border-border/80 bg-background p-3 space-y-3">
          <div className="h-10 w-full rounded-lg bg-muted/70 animate-pulse" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 w-full rounded-xl border border-border/60 bg-card/60 animate-pulse"
            />
          ))}
        </div>

        {/* Center Canvas */}
        <div className="flex-1 min-w-0 bg-muted/30 obsidian-grid p-6 flex justify-center">
          <div className="w-full max-w-[1100px] h-full rounded-xl border border-border/70 bg-card/60 p-8 space-y-6">
            <div className="mx-auto h-10 w-2/3 rounded-lg bg-muted/70 animate-pulse" />
            <div className="mx-auto h-4 w-1/2 rounded bg-muted/50 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-40 rounded-xl bg-muted/50 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Inspector */}
        <div className="hidden xl:flex w-[280px] shrink-0 flex-col border-l border-border/80 bg-background p-3.5 space-y-4">
          <div className="h-5 w-28 rounded bg-muted animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-muted/50 animate-pulse" />
          <div className="h-32 w-full rounded-xl bg-muted/50 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
