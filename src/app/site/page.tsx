import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CreditCard,
  GitBranch,
  Globe,
  Layers,
} from "lucide-react";
import { pricingCards } from "@/lib/constants";
import { cn, constructMetadata } from "@/lib/utils";
import InteractiveHeroPreview from "@/components/site/InteractiveHeroPreview";

const HomePage: React.FC = () => {
  return (
    <div className="min-h-[100dvh] bg-background pt-16 text-foreground">
      {/* Split Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1 font-mono text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Agency Operating System
            </span>
            <h1 className="text-4xl font-semibold tracking-tight leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
              Run every client from one obsidian workspace.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
              Provision isolated sub accounts, publish custom-subdomain funnels,
              manage CRM pipelines, and collect Stripe Connect payouts in one
              system.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/agency"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Launch Agency
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border/80 bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                View Pricing
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <InteractiveHeroPreview />
          </div>
        </div>
      </section>

      {/* Asymmetric 4-cell Bento Platform Showcase */}
      <section id="platform" className="scroll-mt-16 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Four core engines, zero tab sprawl.
            </h2>
            <p className="text-sm text-muted-foreground">
              Every module shares permissions, contacts, and live Stripe billing
              out of the box.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Cell 1: Multi-tenant Subaccounts */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-border/80 bg-card/80 p-6">
              <div className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                  <Layers className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold">
                  Isolated Client Subaccounts
                </h3>
                <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                  Give every client their own branded workspace with role-based
                  permissions, custom media buckets, and instant ⌘K switching.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {["Masoom Tech", "Northstar Labs", "Kestrel Studio"].map(
                  (name, i) => (
                    <div
                      key={name}
                      className="rounded-xl border border-border/70 bg-background/70 p-3"
                    >
                      <p className="text-xs font-medium text-foreground">
                        {name}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-primary">
                        {i === 0 ? "Agency" : "Subaccount"}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Cell 2: Visual Funnel Publishing */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border/80 bg-background p-6">
              <div className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/80 bg-card text-primary">
                  <Globe className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold">
                  Live Subdomain Funnels
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Compose multi-step pages in the visual editor and ship
                  instantly to custom subdomains with embedded Stripe Checkout.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-border/70 bg-card p-3 font-mono text-xs text-muted-foreground">
                <span className="text-primary">https://</span>
                client-launch.projex.app/checkout
              </div>
            </div>

            {/* Cell 3: Stripe Connect Billing */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-border/80 bg-background p-6">
              <div className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/80 bg-card text-primary">
                  <CreditCard className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold">
                  Native Stripe Connect
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Collect recurring agency retainers, automate platform fees,
                  and monitor live conversion rates without external plugins.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between rounded-xl border border-primary/25 bg-primary/[0.06] px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  Platform fee split
                </span>
                <span className="font-mono text-xs font-semibold text-primary">
                  Automated
                </span>
              </div>
            </div>

            {/* Cell 4: Board + List CRM Pipelines */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-border/80 bg-card/80 p-6">
              <div className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                  <GitBranch className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold">
                  Board & List CRM Pipelines
                </h3>
                <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                  Drag deals across lanes or switch to a filterable list view
                  with real-time lane totals, tags, and linked customer records.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                {[
                  { label: "Lead", pct: "w-1/4", color: "bg-zinc-500" },
                  { label: "Proposal", pct: "w-1/3", color: "bg-amber-500" },
                  { label: "Closed Won", pct: "w-5/12", color: "bg-primary" },
                ].map((bar) => (
                  <div key={bar.label} className={cn("space-y-1.5", bar.pct)}>
                    <div className={cn("h-2 rounded-full", bar.color)} />
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {bar.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Strip */}
      <section
        id="workflow"
        className="scroll-mt-16 border-y border-border/60 bg-card/40 obsidian-grid py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Provision workspaces",
                body: "Create your agency, invite teammates, and spin up isolated client sub accounts in seconds.",
              },
              {
                step: "02",
                title: "Publish funnels & pipelines",
                body: "Build conversion funnels visually and route every incoming lead straight into your CRM board.",
              },
              {
                step: "03",
                title: "Collect Stripe payouts",
                body: "Connect Stripe accounts per agency or client and monitor live checkout revenue in real time.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border/80 bg-background/90 p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-semibold text-primary">
                  {item.step}
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Predictable agency pricing.
            </h2>
            <p className="text-sm text-muted-foreground">
              Start free with Starter, or unlock unlimited sub accounts and
              rebilling as you grow.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {pricingCards.map((card) => {
              const isFeatured = card.title === "Unlimited Saas";
              return (
                <div
                  key={card.title}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border p-6",
                    isFeatured
                      ? "border-primary/60 bg-primary/[0.04]"
                      : "border-border/80 bg-card/80"
                  )}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-foreground">
                        {card.title}
                      </h3>
                      {isFeatured && (
                        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
                          Popular
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                        {card.price}
                      </span>
                      {card.duration && (
                        <span className="text-xs text-muted-foreground">
                          / {card.duration}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {card.description}
                    </p>

                    <ul className="space-y-2.5 border-t border-border/60 pt-5">
                      {card.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-xs text-muted-foreground"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={
                      card.priceId
                        ? `/agency?plan=${card.priceId}`
                        : "/agency"
                    }
                    className={cn(
                      "mt-8 inline-flex h-9 w-full items-center justify-center rounded-lg text-xs font-medium transition-colors",
                      isFeatured
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border border-border/80 bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    Launch Agency
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-primary text-[10px] font-bold text-primary-foreground">
              P
            </span>
            <span className="font-medium text-foreground">Projex</span>
            <span>· Agency Operating System</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="#platform" className="hover:text-foreground">
              Platform
            </Link>
            <Link href="#pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="/agency" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

export const metadata = constructMetadata();
