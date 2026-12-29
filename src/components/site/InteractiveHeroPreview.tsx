"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, GitBranch, Globe, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

type TabId = "revenue" | "pipelines" | "funnels";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "revenue", label: "Revenue", icon: TrendingUp },
  { id: "pipelines", label: "Pipelines", icon: GitBranch },
  { id: "funnels", label: "Funnels", icon: Globe },
];

export default function InteractiveHeroPreview() {
  const [active, setActive] = useState<TabId>("revenue");

  return (
    <div className="relative rounded-2xl border border-border/80 bg-card/90 p-3 shadow-2xl shadow-black/40">
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-border/70 px-3 pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
        </div>
        <div className="inline-flex rounded-lg border border-border/70 bg-background p-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="hero-preview-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-muted"
                  />
                )}
                <Icon className="relative z-10 h-3 w-3 text-primary" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          live
        </span>
      </div>

      {/* Interactive Panel Body */}
      <div className="p-4 min-h-[290px]">
        {active === "revenue" && (
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Agency Net Revenue
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground tabular-nums">
                  $48,920.00
                </p>
              </div>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
                +24.8%
              </span>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/70 p-3">
              <svg viewBox="0 0 420 120" className="h-28 w-full">
                <defs>
                  <linearGradient id="heroEm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,98 C55,92 85,72 140,76 C195,80 235,44 290,48 C345,52 380,20 420,14 L420,120 L0,120 Z"
                  fill="url(#heroEm)"
                />
                <path
                  d="M0,98 C55,92 85,72 140,76 C195,80 235,44 290,48 C345,52 380,20 420,14"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Subaccounts", value: "12" },
                { label: "Win rate", value: "68%" },
                { label: "Pending", value: "$9.4k" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-border/60 bg-background/60 p-2.5"
                >
                  <p className="text-[10px] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "pipelines" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Enterprise Sales Pipeline
              </p>
              <span className="font-mono text-[11px] text-primary">
                $64,500 open
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                {
                  stage: "Qualified",
                  color: "#3b82f6",
                  deals: [
                    { name: "Acme Retainer", val: "$12,000" },
                    { name: "Northstar Web", val: "$8,500" },
                  ],
                },
                {
                  stage: "Proposal",
                  color: "#f59e0b",
                  deals: [{ name: "Kestrel SaaS", val: "$24,000" }],
                },
                {
                  stage: "Won",
                  color: "#10b981",
                  deals: [{ name: "Vanguard Labs", val: "$20,000" }],
                },
              ].map((col) => (
                <div
                  key={col.stage}
                  className="rounded-xl border border-border/60 bg-background/60 p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: col.color }}
                    />
                    <span>{col.stage}</span>
                  </div>
                  {col.deals.map((d) => (
                    <div
                      key={d.name}
                      className="rounded-lg border border-border/60 bg-card p-2 space-y-1"
                    >
                      <p className="truncate text-[11px] font-medium text-foreground">
                        {d.name}
                      </p>
                      <p className="font-mono text-[10px] text-primary">
                        {d.val}
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "funnels" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Published Client Funnels
              </p>
              <span className="font-mono text-[11px] text-muted-foreground">
                3 live
              </span>
            </div>
            <div className="space-y-2">
              {[
                {
                  name: "Q4 Product Launch",
                  domain: "launch.projex.app",
                  visits: "4,820",
                  live: true,
                },
                {
                  name: "Agency Retainer Intake",
                  domain: "intake.projex.app",
                  visits: "1,940",
                  live: true,
                },
                {
                  name: "Annual Summit Checkout",
                  domain: "summit.projex.app",
                  visits: "890",
                  live: true,
                },
              ].map((f) => (
                <div
                  key={f.name}
                  className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {f.name}
                    </p>
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {f.domain}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-foreground tabular-nums">
                      {f.visits}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
