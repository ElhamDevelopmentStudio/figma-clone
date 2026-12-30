import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { ProjexLogo } from "@/components/global/ProjexLogo";
import { pricingCards } from "@/lib/constants";
import { cn, constructMetadata } from "@/lib/utils";

const FAQS = [
  {
    q: "Can I start without a credit card?",
    a: "Yes. The Starter plan is free and includes up to 3 client sub-accounts, 2 team members, and unlimited pipelines. Upgrade whenever you need more room.",
  },
  {
    q: "Are client workspaces completely separate?",
    a: "Yes. Each sub-account has its own funnels, media library, contacts, deal pipelines, and Stripe connection. Staff only see the sub-accounts you grant them access to.",
  },
  {
    q: "How does Stripe checkout work for my clients?",
    a: "Connect a Stripe account via Stripe Connect OAuth, create one-time or recurring products right inside Projex, and let customers pick one, multiple, or all items at checkout.",
  },
  {
    q: "How are client websites published?",
    a: "Every funnel gets its own subdomain URL out of the box. Hit Save in the visual editor and your changes are live immediately.",
  },
];

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-foreground">
      {/* Hero */}
      <section className="border-b border-border/80 bg-background">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
              Multi-Tenant CMS &amp; Agency CRM
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] leading-[1.08] text-foreground sm:text-6xl">
              Client websites, pipelines, and Stripe billing — in one place.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[16.5px] leading-[1.6] text-muted-foreground sm:text-[18px]">
              Give every client their own workspace, visual page builder, CRM
              board, and direct Stripe checkout without stitching together five
              different subscriptions.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/agency"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-[14.5px] font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                Start free workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-[14.5px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                View pricing
              </Link>
            </div>
            <p className="mt-3.5 text-[13px] text-muted-foreground">
              Free Starter plan for up to 3 sub-accounts &middot; No credit card
              required
            </p>
          </div>

          {/* Fresh Real App Screenshot */}
          <div className="mt-14 sm:mt-16">
            <div className="overflow-hidden rounded-2xl border border-border/90 bg-card p-1.5 shadow-2xl shadow-black/25">
              <Image
                src="/assets/showcase-dashboard.png"
                alt="Projex agency command center showing Northstar Digital client workspaces and metrics"
                width={2880}
                height={1800}
                priority
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature 1: Visual Page & Funnel Builder */}
      <section
        id="builder"
        className="scroll-mt-20 border-b border-border/80 bg-card/40 py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
              Visual Page Builder
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-foreground sm:text-4xl">
              Build and publish client pages without fighting templates.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-muted-foreground">
              Preview ready-made sections before dragging them onto the canvas,
              edit headings inline, switch between desktop, tablet, and mobile,
              and publish straight to a client subdomain.
            </p>
            <ul className="space-y-2.5 pt-2 text-[14.5px] text-foreground/90">
              {[
                "Click any block to preview, drag and drop to place",
                "Built-in lead forms and selectable Stripe Checkout",
                "Multi-step funnels with drag-to-reorder routing",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-border/90 bg-card p-1.5 shadow-xl shadow-black/20">
              <Image
                src="/assets/showcase-builder.png"
                alt="Projex 3-pane visual funnel and page builder studio"
                width={2880}
                height={1800}
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature 2: Kanban Deal Pipelines */}
      <section
        id="pipelines"
        className="scroll-mt-20 border-b border-border/80 bg-background py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-border/90 bg-card p-1.5 shadow-xl shadow-black/20">
              <Image
                src="/assets/showcase-pipeline.png"
                alt="Projex Kanban deal pipeline board showing lanes, deal values, and tags"
                width={2880}
                height={1800}
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="order-1 space-y-5 lg:order-2 lg:col-span-5">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
              Pipelines &amp; CRM
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-foreground sm:text-4xl">
              Every lead from your pages lands where your team works.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-muted-foreground">
              Move deals across custom stages, switch between Board and List
              views, tag opportunities, and keep every customer contact tied to
              their workspace.
            </p>
            <ul className="space-y-2.5 pt-2 text-[14.5px] text-foreground/90">
              {[
                "Live lane totals calculated automatically",
                "Assign team members, tags, and contact records per ticket",
                "Full chronological activity log across each sub-account",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Feature 3: Visual Automations Studio */}
      <section
        id="automations"
        className="scroll-mt-20 border-b border-border/80 bg-background py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
              Automations Studio
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Connect forms, deals, and webhooks on one visual canvas.
            </h2>
            <p className="text-[15px] leading-[1.7] text-muted-foreground">
              Trigger workflows from funnel form submissions, Stripe checkouts,
              pipeline stage moves, or incoming webhooks. Branch with
              conditions, simulate safely with Dry-Run, and inspect every step
              in the execution debugger.
            </p>
            <ul className="space-y-2.5 pt-2 text-[14px] text-foreground/90">
              {[
                "14 built-in trigger, logic, CRM, and Slack/Discord/HTTP nodes",
                "Safe Dry-Run simulation mode before going live",
                "Real-time step-by-step execution logs and async webhook queue",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border/80 bg-card/70 p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-border/60 pb-3 text-xs text-muted-foreground">
                <span className="font-mono">New Lead Welcome · Active</span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                  Dry-Run Ready
                </span>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { step: "01 Trigger", title: "Funnel Form Submitted", desc: "Captures lead name & email" },
                  { step: "02 Condition", title: "IF Deal Value > $1,000", desc: "Routes VIP leads instantly" },
                  { step: "03 Action", title: "Create Deal & Notify", desc: "Adds ticket + Slack alert" },
                ].map((node) => (
                  <div
                    key={node.step}
                    className="rounded-xl border border-border/70 bg-background/80 p-3.5 space-y-1"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                      {node.step}
                    </p>
                    <p className="text-xs font-semibold text-foreground">
                      {node.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {node.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 3-Column Capabilities Strip */}
      <section className="border-b border-border/80 bg-card/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
            {[
              {
                title: "Isolated client sub-accounts",
                body: "Every client gets their own space, files, contacts, and scoped team permissions. Switch between them in a keystroke with ⌘K.",
              },
              {
                title: "Direct Stripe Connect billing",
                body: "Create one-time or recurring products right inside Projex and let buyers choose one, multiple, or all items at checkout.",
              },
              {
                title: "Shared client media library",
                body: "Upload brand assets once per client workspace and drop them straight into any funnel page or product listing.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="border-t border-border pt-6 space-y-2.5"
              >
                <h3 className="text-[17px] font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="scroll-mt-20 border-b border-border/80 bg-background py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-primary">
              Pricing
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Simple, flat pricing as your agency grows.
            </h2>
            <p className="mt-3 text-[15.5px] text-muted-foreground">
              Start free with Starter, or unlock unlimited sub-accounts and
              rebilling whenever you&apos;re ready.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {pricingCards.map((card) => {
              const isFeatured = card.title === "Unlimited Saas";
              return (
                <div
                  key={card.title}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border p-7 transition-colors",
                    isFeatured
                      ? "border-primary/70 bg-card shadow-lg shadow-primary/5"
                      : "border-border/80 bg-card/60"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[18px] font-semibold text-foreground">
                        {card.title}
                      </h3>
                      {isFeatured && (
                        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-muted-foreground">
                      {card.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1 border-b border-border/70 pb-6">
                      <span className="font-mono text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                        {card.price}
                      </span>
                      {card.duration && (
                        <span className="text-[14px] text-muted-foreground">
                          / {card.duration}
                        </span>
                      )}
                    </div>

                    <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {card.highlight}
                    </p>
                    <ul className="mt-3.5 space-y-3 text-[14px] text-foreground/90">
                      {card.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={
                      card.priceId ? `/agency?plan=${card.priceId}` : "/agency"
                    }
                    className={cn(
                      "mt-8 inline-flex h-10 w-full items-center justify-center rounded-lg text-[14px] font-medium transition-colors",
                      isFeatured
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    {card.title === "Starter"
                      ? "Get started free"
                      : `Choose ${card.title}`}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="scroll-mt-20 border-b border-border/80 bg-card/40 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
            Frequently asked questions
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q} className="space-y-2">
                <h3 className="text-[15.5px] font-semibold text-foreground">
                  {item.q}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-muted-foreground">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-b border-border/80 bg-background py-16 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl border border-border/80 bg-card px-6 py-10 sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
              Ready to move your clients into one workspace?
            </h2>
            <p className="text-[15px] text-muted-foreground">
              Set up your agency in two minutes. Free Starter plan included.
            </p>
          </div>
          <Link
            href="/agency"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-6 text-[14.5px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Create your agency
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background py-10 text-[13.5px] text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2.5">
            <ProjexLogo size={24} />
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="#builder" className="hover:text-foreground">
              Page Builder
            </Link>
            <Link href="#pipelines" className="hover:text-foreground">
              Pipelines
            </Link>
            <Link href="#pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="#faq" className="hover:text-foreground">
              FAQ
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
