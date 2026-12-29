"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Layers,
  Plus,
  Rocket,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ChartPoint = {
  id: string;
  created: string;
  amount_total: number;
  status: string | null;
};

type SubAccountItem = {
  id: string;
  name: string;
  subAccountLogo: string;
  companyEmail: string;
  address: string;
  city: string;
};

type Props = {
  agencyId: string;
  agencyName: string;
  currentYear: number;
  currency: string;
  net: number;
  potentialIncome: number;
  closingRate: number;
  wonCount: number;
  abandonedCount: number;
  goal: number;
  isStripeConnected: boolean;
  transactions: ChartPoint[];
  subaccounts: SubAccountItem[];
};

export default function AgencyCommandCenter({
  agencyId,
  agencyName,
  currentYear,
  currency,
  net,
  potentialIncome,
  closingRate,
  wonCount,
  abandonedCount,
  goal,
  isStripeConnected,
  transactions,
  subaccounts,
}: Props) {
  const [view, setView] = useState<"overview" | "ledger">("overview");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const safeClosing = Number.isFinite(closingRate) ? closingRate : 0;
  const totalSessions = wonCount + abandonedCount;
  const wonRatio =
    totalSessions > 0 ? Math.round((wonCount / totalSessions) * 100) : 0;
  const goalPct = Math.min(
    100,
    Math.round((subaccounts.length / Math.max(1, goal)) * 100)
  );

  // Build normalized chart coordinates
  const chartData = useMemo(() => {
    const pts =
      transactions.length > 0
        ? transactions.slice(-12)
        : [
            { id: "p1", created: "Jan", amount_total: 0, status: "empty" },
            { id: "p2", created: "Mar", amount_total: 0, status: "empty" },
            { id: "p3", created: "May", amount_total: 0, status: "empty" },
            { id: "p4", created: "Jul", amount_total: 0, status: "empty" },
            { id: "p5", created: "Sep", amount_total: 0, status: "empty" },
            { id: "p6", created: "Nov", amount_total: 0, status: "empty" },
          ];

    const maxVal = Math.max(100, ...pts.map((p) => p.amount_total || 0));
    const width = 640;
    const height = 200;
    const padX = 14;
    const padY = 18;
    const step =
      pts.length > 1 ? (width - padX * 2) / (pts.length - 1) : width / 2;

    const coords = pts.map((p, idx) => {
      const x = padX + idx * step;
      const ratio = (p.amount_total || 0) / maxVal;
      const y = height - padY - ratio * (height - padY * 2);
      return { ...p, x, y };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");

    const areaPath =
      coords.length > 0
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`
        : "";

    return { coords, linePath, areaPath, width, height, hasRealData: transactions.length > 0 };
  }, [transactions]);

  const activePoint =
    hoveredIdx !== null ? chartData.coords[hoveredIdx] : null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-12">
      {/* Command Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {agencyName} · FY {currentYear}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Command Center
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5">
            <button
              type="button"
              onClick={() => setView("overview")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                view === "overview"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setView("ledger")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                view === "ledger"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Transactions
            </button>
          </div>
          <Link
            href={`/agency/${agencyId}/all-subaccounts`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Clients
          </Link>
        </div>
      </div>

      {/* Main Asymmetric Split: Revenue Trajectory (2 cols) + Goal & Funnel Rail (1 col) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Hero Revenue Trajectory */}
        <div className="xl:col-span-8 flex flex-col justify-between rounded-2xl border border-border/80 bg-background/60 p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-wrap items-baseline gap-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Net Revenue
                </p>
                <p className="mt-1.5 font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl">
                  {currency}
                  {net.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="border-l border-border/70 pl-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Pending Pipeline
                </p>
                <p className="mt-1.5 font-mono text-2xl font-medium tracking-tight text-muted-foreground tabular-nums">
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
              <span>win rate</span>
            </div>
          </div>

          {view === "overview" ? (
            <div className="mt-6">
              <div className="mb-2 flex h-5 items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {activePoint && chartData.hasRealData
                    ? `${activePoint.created} · ${currency}${activePoint.amount_total.toFixed(2)}`
                    : chartData.hasRealData
                      ? "Hover any point to inspect checkout volume"
                      : "Connect Stripe and process checkouts to populate live trajectory"}
                </span>
                <span className="font-mono">{currentYear}</span>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card/60 p-3">
                <svg
                  viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                  className="h-52 w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity="0.32"
                      />
                      <stop
                        offset="100%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity="0.0"
                      />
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
                    <path d={chartData.areaPath} fill="url(#emeraldArea)" />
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

                <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] text-muted-foreground">
                  {chartData.coords
                    .filter(
                      (_, idx) =>
                        chartData.coords.length <= 6 ||
                        idx % 2 === 0 ||
                        idx === chartData.coords.length - 1
                    )
                    .map((pt) => (
                      <span key={pt.id}>{pt.created}</span>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-xl border border-border/60 bg-card/60">
              {transactions.length > 0 ? (
                <div className="max-h-60 divide-y divide-border/50 overflow-y-auto">
                  {transactions.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            t.status === "complete"
                              ? "bg-primary"
                              : "bg-amber-500"
                          )}
                        />
                        <span className="font-mono text-muted-foreground">
                          {t.created}
                        </span>
                      </div>
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {currency}
                        {t.amount_total.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-muted-foreground">
                  No checkout sessions recorded in {currentYear}.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Rail: Stripe Status + Conversion Funnel + Goal */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* Stripe Connection Card */}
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
                  href={`/agency/${agencyId}/launchpad`}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Connect
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {isStripeConnected
                ? "Live revenue, checkout sessions, and payouts are synced."
                : "Link Stripe in Launchpad to stream live checkout revenue."}
            </p>
          </div>

          {/* Conversion Funnel Bar */}
          <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Conversion Funnel
              </span>
              <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {safeClosing}%
              </span>
            </div>

            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${wonRatio}%` }}
              />
              <div
                className="h-full bg-rose-500/70 transition-all duration-500"
                style={{
                  width: `${totalSessions > 0 ? 100 - wonRatio : 0}%`,
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-border/60 bg-card/70 p-3">
                <p className="text-[11px] text-muted-foreground">Won Carts</p>
                <p className="mt-1 font-mono text-lg font-semibold text-primary tabular-nums">
                  {wonCount}
                </p>
              </div>
              <div className="rounded-xl border border-border/60 bg-card/70 p-3">
                <p className="text-[11px] text-muted-foreground">Abandoned</p>
                <p className="mt-1 font-mono text-lg font-semibold text-rose-400 tabular-nums">
                  {abandonedCount}
                </p>
              </div>
            </div>
          </div>

          {/* Agency Goal Block */}
          <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Client Goal
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {subaccounts.length} / {goal} ({goalPct}%)
              </span>
            </div>

            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 10 }).map((_, idx) => {
                const filled = (idx + 1) * 10 <= goalPct;
                return (
                  <div
                    key={idx}
                    className={cn(
                      "h-2 rounded-sm transition-colors",
                      filled ? "bg-primary" : "bg-muted"
                    )}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-muted-foreground">
                {Math.max(0, goal - subaccounts.length)} remaining to target
              </span>
              <Link
                href={`/agency/${agencyId}/settings`}
                className="font-medium text-primary hover:underline"
              >
                Adjust goal
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Live Client Roster */}
      <div className="rounded-2xl border border-border/80 bg-background/60 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              Client Workspaces
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {subaccounts.length}
            </span>
          </div>
          <Link
            href={`/agency/${agencyId}/all-subaccounts`}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Manage all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {subaccounts.length > 0 ? (
          <div className="divide-y divide-border/50">
            {subaccounts.slice(0, 6).map((sub) => (
              <Link
                key={sub.id}
                href={`/subaccount/${sub.id}`}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/30"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/40">
                    {sub.subAccountLogo ? (
                      <Image
                        src={sub.subAccountLogo}
                        alt={sub.name}
                        fill
                        sizes="36px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <Building2 className="m-2 h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {sub.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sub.companyEmail}
                      {sub.city ? ` · ${sub.city}` : ""}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/70 bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-foreground">
                  Open
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Rocket className="h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium text-foreground">
              No client workspaces yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Provision your first sub account to start building funnels and
              pipelines.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
