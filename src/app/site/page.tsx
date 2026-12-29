import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { pricingCards } from "@/lib/constants";
import { constructMetadata } from "@/lib/utils";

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
    <div className="min-h-screen bg-white text-zinc-950 antialiased selection:bg-emerald-100 selection:text-emerald-950">
      {/* Hero */}
      <section className="relative border-b border-zinc-200/80 bg-gradient-to-b from-white via-white to-[#F7F7F5]">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
              Multi-tenant CMS &amp; Agency CRM
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] leading-[1.08] text-zinc-950 sm:text-6xl">
              Client websites, pipelines, and Stripe billing — in one place.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.6] text-zinc-600 sm:text-[18px]">
              Give every client their own workspace, visual page builder, CRM
              board, and direct Stripe checkout without stitching together five
              different subscriptions.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/agency"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-zinc-950 px-6 text-[14.5px] font-medium text-white shadow-sm transition-colors hover:bg-zinc-800"
              >
                Start free workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-6 text-[14.5px] font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
              >
                View pricing
              </Link>
            </div>
            <p className="mt-3.5 text-[13px] text-zinc-500">
              Free Starter plan for up to 3 sub-accounts &middot; No credit card
              required
            </p>
          </div>

          {/* Real App Screenshot */}
          <div className="mt-14 sm:mt-16">
            <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-zinc-950 p-1.5 shadow-[0_28px_80px_-20px_rgba(15,23,42,0.22)]">
              <Image
                src="/assets/preview.png"
                alt="Projex agency dashboard showing client revenue, pipeline progress, and checkout activity"
                width={1920}
                height={1080}
                priority
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature 1: Visual Page & Funnel Builder */}
      <section id="builder" className="scroll-mt-20 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
              Visual Page Builder
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-zinc-950 sm:text-4xl">
              Build and publish client pages without fighting templates.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-zinc-600">
              Drag ready-made sections, edit headings inline, preview across
              desktop, tablet, and mobile, and publish straight to a client
              subdomain.
            </p>
            <ul className="space-y-2.5 pt-2 text-[14.5px] text-zinc-700">
              {[
                "Preview blocks before dragging them onto the canvas",
                "Built-in lead capture forms and selectable Stripe Checkout",
                "Multi-step funnels with drag-to-reorder routing",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 p-1.5 shadow-[0_20px_50px_-18px_rgba(15,23,42,0.18)]">
              <Image
                src="/assets/webBuilder.png"
                alt="Projex visual funnel and page builder"
                width={1920}
                height={1080}
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature 2: Kanban Deal Pipelines */}
      <section
        id="pipelines"
        className="scroll-mt-20 border-y border-zinc-200/80 bg-[#F7F7F5] py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 p-1.5 shadow-[0_20px_50px_-18px_rgba(15,23,42,0.18)]">
              <Image
                src="/assets/Pipeline.png"
                alt="Projex Kanban deal pipeline board"
                width={1920}
                height={1080}
                className="w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="order-1 space-y-5 lg:order-2 lg:col-span-5">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
              Pipelines &amp; CRM
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-zinc-950 sm:text-4xl">
              Every lead from your pages lands where your team works.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-zinc-600">
              Move deals across custom stages, switch between Board and List
              views, tag opportunities, and keep every customer contact tied to
              their workspace.
            </p>
            <ul className="space-y-2.5 pt-2 text-[14.5px] text-zinc-700">
              {[
                "Live lane totals calculated automatically",
                "Assign team members, tags, and contact records per ticket",
                "Full chronological activity log across each sub-account",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Clean 3-Column Capabilities Strip */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
            {[
              {
                title: "Isolated client sub-accounts",
                body: "Every client gets their own space, files, contacts, and scoped team permissions. Switch between them in a keystroke.",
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
                className="border-t border-zinc-200 pt-6 space-y-2.5"
              >
                <h3 className="text-[17px] font-semibold tracking-tight text-zinc-950">
                  {item.title}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-zinc-600">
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
        className="scroll-mt-20 border-t border-zinc-200/80 bg-[#F7F7F5] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
              Pricing
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-4xl">
              Simple, flat pricing as your agency grows.
            </h2>
            <p className="mt-3 text-[15.5px] text-zinc-600">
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
                  className={
                    isFeatured
                      ? "flex flex-col justify-between rounded-2xl border-2 border-zinc-950 bg-white p-7 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.16)]"
                      : "flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-7"
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[18px] font-semibold text-zinc-950">
                        {card.title}
                      </h3>
                      {isFeatured && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-zinc-500">
                      {card.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1 border-b border-zinc-200/80 pb-6">
                      <span className="text-4xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                        {card.price}
                      </span>
                      {card.duration && (
                        <span className="text-[14px] text-zinc-500">
                          / {card.duration}
                        </span>
                      )}
                    </div>

                    <p className="mt-5 text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
                      {card.highlight}
                    </p>
                    <ul className="mt-3.5 space-y-3 text-[14px] text-zinc-700">
                      {card.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={
                      card.priceId ? `/agency?plan=${card.priceId}` : "/agency"
                    }
                    className={
                      isFeatured
                        ? "mt-8 inline-flex h-10 w-full items-center justify-center rounded-lg bg-zinc-950 text-[14px] font-medium text-white transition-colors hover:bg-zinc-800"
                        : "mt-8 inline-flex h-10 w-full items-center justify-center rounded-lg border border-zinc-300 bg-white text-[14px] font-medium text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
                    }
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
        className="scroll-mt-20 border-t border-zinc-200/80 bg-white py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950 sm:text-3xl">
            Frequently asked questions
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q} className="space-y-2">
                <h3 className="text-[15.5px] font-semibold text-zinc-950">
                  {item.q}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-zinc-600">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="border-t border-zinc-200/80 bg-zinc-950 py-16 text-white sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
              Ready to move your clients into one workspace?
            </h2>
            <p className="text-[15px] text-zinc-400">
              Set up your agency in two minutes. Free Starter plan included.
            </p>
          </div>
          <Link
            href="/agency"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-white px-6 text-[14.5px] font-medium text-zinc-950 transition-colors hover:bg-zinc-100"
          >
            Create your agency
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white py-10 text-[13.5px] text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-[11px] font-bold text-white">
              P
            </span>
            <span className="font-semibold text-zinc-900">Projex</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="#builder" className="hover:text-zinc-900">
              Page Builder
            </Link>
            <Link href="#pipelines" className="hover:text-zinc-900">
              Pipelines
            </Link>
            <Link href="#pricing" className="hover:text-zinc-900">
              Pricing
            </Link>
            <Link href="#faq" className="hover:text-zinc-900">
              FAQ
            </Link>
            <Link href="/agency" className="hover:text-zinc-900">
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
