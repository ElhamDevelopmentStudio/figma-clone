"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Globe,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

type SessionRow = {
  id: string;
  email: string;
  created: string;
  amount_total: number;
  status: string | null;
};

type FunnelMetric = {
  id: string;
  name: string;
  subDomainName: string | null;
  totalVisits: number;
  pageCount: number;
};

type Props = {
  subAccountId: string;
  subAccountName: string;
  currentYear: number;
  currency: string;
  net: number;
  potentialIncome: number;
  closingRate: number;
  wonCount: number;
  abandonedCount: number;
  isStripeConnected: boolean;
  sessions: SessionRow[];
  funnels: FunnelMetric[];
};

export default function SubaccountCommandCenter({
  subAccountId,
  subAccountName,
  currentYear,
  currency,
  net,
  potentialIncome,
  closingRate,
  wonCount,
  abandonedCount,
  isStripeConnected,
  sessions,
  funnels,
}: Props) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const safeClosing = Number.isFinite(closingRate) ? closingRate : 0;
  const totalSessions = wonCount + abandonedCount;
  const wonRatio =
    totalSessions > 0 ? Math.round((wonCount / totalSessions) * 100) : 0;
  const maxVisits = Math.max(1, ...funnels.map((f) => f.totalVisits));

  const chartData = useMemo(() => {
    const pts =
      sessions.length > 0
        ? sessions.slice(-12)
        : [
            { id: "s1", email: "", created: "Jan", amount_total: 0, status: null },
            { id: "s2", email: "", created: "Mar", amount_total: 0, status: null },
            { id: "s3", email: "", created: "May", amount_total: 0, status: null },
            { id: "s4", email: "", created: "Jul", amount_total: 0, status: null },
            { id: "s5", email: "", created: "Sep", amount_total: 0, status: null },
            { id: "s6", email: "", created: "Nov", amount_total: 0, status: null },
          ];
    const maxVal = Math.max(100, ...pts.map((p) => p.amount_total || 0));
    const width = 620;
    const height = 185;
    const padX = 14;
    const padY = 18;
    const step =
      pts.length > 1 ? (width - padX * 2) / (pts.length - 1) : width / 2;

    const coords = pts.map((p, i) => ({
      ...p,
      x: padX + i * step,
      y: height - padY - ((p.amount_total || 0) / maxVal) * (height - padY * 2),
    }));

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    const areaPath =
      coords.length > 0
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`
        : "";

    return { coords, linePath, areaPath, width, height, hasReal: sessions.length > 0 };
  }, [sessions]);

  const activePoint = hoveredIdx !== null ? chartData.coords[hoveredIdx] : null;
  const completedSessions = sessions.filter((s) => s.status === "complete");

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {subAccountName} · FY {currentYear}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Workspace Overview
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/subaccount/${subAccountId}/pipelines`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Pipelines
          </Link>
          <Link
            href={`/subaccount/${subAccountId}/funnels`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Funnels
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Revenue Trajectory */}
        <div className="xl:col-span-8 rounded-2xl border border-border/80 bg-background/60 p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Net Revenue
                </p>
                <p className="mt-1.5 font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {currency}
                  {net.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="border-l border-border/70 pl-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Potential
                </p>
                <p className="mt-1.5 font-mono text-2xl font-medium text-muted-foreground tabular-nums">
                  {currency}
                  {potentialIncome.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <TrendingUp className="h-3 w-3" />
              <span className="font-mono tabular-nums">{safeClosing}%</span>
              <span>conversion</span>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 h-4 text-[11px] text-muted-foreground">
              {activePoint && chartData.hasReal
                ? `${activePoint.created} · ${currency}${activePoint.amount_total.toFixed(2)}`
                : chartData.hasReal
                  ? "Hover any point to inspect checkout session volume"
                  : "Connect Stripe to stream live checkout activity"}
            </p>
            <div className="rounded-xl border border-border/60 bg-card/60 p-3">
              <svg
                viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                className="h-48 w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="subEmeraldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75].map((pct) => (
                  <line
                    key={pct}
                    x1="0"
                    x2={chartData.width}
                    y1={chartData.height * pct}
                    y2={chartData.height * pct}
                    stroke="hsl(var(--border))"
                    strokeDasharray="3 4"
                    strokeOpacity="0.55"
                  />
                ))}
                {chartData.areaPath && (
                  <path d={chartData.areaPath} fill="url(#subEmeraldArea)" />
                )}
                {chartData.linePath && (
                  <path
                    d={chartData.linePath}
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {chartData.coords.map((pt, i) => (
                  <g
                    key={pt.id}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredIdx === i ? 5 : 3}
                      fill="hsl(var(--primary))"
                      stroke="hsl(var(--background))"
                      strokeWidth="2"
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Rail: Stripe + Conversion + Funnel Traffic */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div
            className={cn(
              "rounded-2xl border p-4",
              isStripeConnected
                ? "border-primary/25 bg-primary/[0.04]"
                : "border-amber-500/30 bg-amber-500/[0.05]"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard
                  className={cn(
                    "h-4 w-4",
                    isStripeConnected ? "text-primary" : "text-amber-500"
                  )}
                />
                <span className="text-xs font-semibold text-foreground">
                  {isStripeConnected ? "Stripe Connected" : "Connect Stripe"}
                </span>
              </div>
              {isStripeConnected ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : (
                <Link
                  href={`/subaccount/${subAccountId}/launchpad`}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground"
                >
                  Connect
                </Link>
              )}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {isStripeConnected
                ? "Funnel checkouts and payouts are active."
                : "Link Stripe in Launchpad to accept checkout payments."}
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Checkout Funnel
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {safeClosing}%
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary"
                style={{ width: `${wonRatio}%` }}
              />
              <div
                className="h-full bg-rose-500/70"
                style={{ width: `${totalSessions > 0 ? 100 - wonRatio : 0}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-border/60 bg-card/70 p-2.5">
                <p className="text-[11px] text-muted-foreground">Won</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-primary tabular-nums">
                  {wonCount}
                </p>
              </div>
              <div className="rounded-xl border border-border/60 bg-card/70 p-2.5">
                <p className="text-[11px] text-muted-foreground">Abandoned</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-rose-400 tabular-nums">
                  {abandonedCount}
                </p>
              </div>
            </div>
          </div>

          {/* Funnel Traffic Bars */}
          <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Funnel Traffic
              </span>
              <Link
                href={`/subaccount/${subAccountId}/funnels`}
                className="text-[11px] font-medium text-primary hover:underline"
              >
                All funnels
              </Link>
            </div>
            {funnels.length > 0 ? (
              <div className="space-y-2.5">
                {funnels.slice(0, 4).map((f) => (
                  <Link
                    key={f.id}
                    href={`/subaccount/${subAccountId}/funnels/${f.id}`}
                    className="block space-y-1 group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                        {f.name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {f.totalVisits} visits
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary/80"
                        style={{
                          width: `${Math.max(4, Math.round((f.totalVisits / maxVisits) * 100))}%`,
                        }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
                <Globe className="h-4 w-4" />
                <span>No funnels published yet.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/60">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">
            Completed Transactions
          </h2>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {completedSessions.length} settled
          </span>
        </div>
        {completedSessions.length > 0 ? (
          <div className="divide-y divide-border/50">
            {completedSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 px-5 py-3 text-xs hover:bg-muted/20"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {s.email || "Guest customer"}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {s.created}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                  +{currency}
                  {s.amount_total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-muted-foreground">
            No completed checkout transactions yet.
          </div>
        )}
      </div>
    </div>
  );
}
