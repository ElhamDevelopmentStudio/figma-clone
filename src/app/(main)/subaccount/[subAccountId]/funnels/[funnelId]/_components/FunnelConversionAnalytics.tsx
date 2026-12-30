"use client";

import React, { useState } from "react";
import { FunnelPage } from "@prisma/client";
import { BarChart3, FlaskConical, TrendingUp } from "lucide-react";

export default function FunnelConversionAnalytics({
  pages,
}: {
  pages: FunnelPage[];
}) {
  const [abSplit, setAbSplit] = useState(50);
  const sorted = [...pages].sort((a, b) => a.order - b.order);
  const entryVisits = sorted[0]?.visits || 0;
  const totalVisits = sorted.reduce((sum, p) => sum + (p.visits || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/70 bg-card/70 p-4">
          <p className="text-xs text-muted-foreground">Total Funnel Visits</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground tabular-nums">
            {totalVisits}
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card/70 p-4">
          <p className="text-xs text-muted-foreground">Funnel Steps</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground tabular-nums">
            {sorted.length}
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card/70 p-4">
          <p className="text-xs text-muted-foreground">Step-to-Step Retention</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-primary tabular-nums">
            {sorted.length >= 2 && entryVisits > 0
              ? `${Math.min(
                  100,
                  Math.round(((sorted[sorted.length - 1].visits || 0) / entryVisits) * 100)
                )}%`
              : "100%"}
          </p>
        </div>
      </div>

      {/* Step-by-step Conversion Funnel */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">
            Step-to-Step Conversion Breakdown
          </h3>
        </div>
        <div className="space-y-3">
          {sorted.map((page, idx) => {
            const pct =
              idx === 0
                ? 100
                : entryVisits > 0
                  ? Math.min(100, Math.round((page.visits / entryVisits) * 100))
                  : 0;
            return (
              <div key={page.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    {idx + 1}. {page.name}{" "}
                    <span className="font-mono text-muted-foreground">
                      /{page.pathName || ""}
                    </span>
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {page.visits} visits · {pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* A/B Split Testing Controls */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              A/B Variant Traffic Split
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] text-primary">
            <TrendingUp className="h-3 w-3" />
            Variant A {abSplit}% / Variant B {100 - abSplit}%
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={90}
          step={5}
          aria-label="A/B traffic split percentage"
          value={abSplit}
          onChange={(e) => setAbSplit(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}
