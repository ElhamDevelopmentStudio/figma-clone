import React from "react";
import Link from "next/link";
import { pricingCards } from "@/lib/constants";
import { constructMetadata } from "@/lib/utils";

const SERIF = {
  fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
};

const FEATURES = [
  {
    title: "Separate client sub-accounts",
    body: "Every client gets their own isolated workspace with its own pages, contacts, pipelines, and media folder. No accidental edits across accounts.",
  },
  {
    title: "Visual page & funnel builder",
    body: "Drop in sections, text, lead forms, videos, and checkout blocks. Publish straight to a client subdomain without wrestling with themes or FTP.",
  },
  {
    title: "Simple Kanban deal pipelines",
    body: "Keep track of incoming leads and client projects across columns. Drag cards between lanes and see the total value sitting in each stage.",
  },
  {
    title: "Built-in Stripe Connect checkout",
    body: "Connect your agency or client Stripe account, create one-time or recurring products right inside Projex, and let customers pick what they want to buy.",
  },
  {
    title: "Client media library",
    body: "Upload logos, photos, and assets once per sub-account and reuse them across any funnel page without re-uploading.",
  },
  {
    title: "Team invites & plain activity logs",
    body: "Invite teammates, grant access only to the sub-accounts they work on, and check a straightforward chronological log of recent changes.",
  },
];

const FAQS = [
  {
    q: "Do I need a credit card to try it?",
    a: "No. The Starter plan is free and includes up to 3 client sub-accounts, 2 team members, and unlimited pipelines. Upgrade only when you outgrow it.",
  },
  {
    q: "Can my clients see each other's data?",
    a: "Never. Each sub-account has its own permissions, contacts, funnels, media, and Stripe connection. Team members only see sub-accounts you explicitly enable for them.",
  },
  {
    q: "How does Stripe checkout work?",
    a: "You connect your own Stripe account through Stripe Connect OAuth. Payments go directly to the connected account, and you can create products right from the funnel settings tab.",
  },
  {
    q: "Is this another bloated WordPress setup?",
    a: "No plugins to update, no PHP version mismatches, and no third-party checkout extensions breaking after an update. It's one self-contained web app.",
  },
];

const HomePage: React.FC = () => {
  return (
    <div
      className="min-h-screen bg-[#f6f5f0] text-[#222220]"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* Hero */}
      <section className="border-b border-[#d5d2c8] bg-gradient-to-b from-[#ffffff] to-[#f6f5f0]">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 inline-block border border-[#d8d4c5] bg-[#fffdf2] px-2.5 py-0.5 text-[12px] text-[#5c5742]">
              For small web agencies, freelancers &amp; studios managing multiple
              clients
            </p>
            <h1
              className="text-3xl font-bold leading-[1.18] tracking-tight text-[#191916] sm:text-5xl"
              style={SERIF}
            >
              A plain, reliable CMS for running all your client sites in one
              place.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-[#4f4e48]">
              Build client funnels, manage lead pipelines, store media, and take
              Stripe payments without juggling six subscriptions or maintaining
              a pile of WordPress plugins.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/agency"
                className="inline-flex items-center justify-center rounded-[3px] border border-[#1b6136] bg-gradient-to-b from-[#2f9e5b] to-[#237a45] px-5 py-2.5 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.14)] hover:from-[#298f51] hover:to-[#1e6b3c]"
              >
                Set up your agency — it&apos;s free
              </Link>
              <Link
                href="#pricing"
                className="inline-flex items-center justify-center rounded-[3px] border border-[#c5c1b4] bg-gradient-to-b from-[#ffffff] to-[#eeece4] px-5 py-2.5 text-[15px] font-medium text-[#2c2b27] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_1px_rgba(0,0,0,0.06)] hover:from-[#faf9f5] hover:to-[#e6e3d8]"
              >
                See plans &amp; pricing &darr;
              </Link>
            </div>
            <p className="mt-2.5 text-[12px] text-[#757268]">
              Takes about 2 minutes to start. No credit card required for
              Starter.
            </p>
          </div>

          {/* Static Old-School Browser Window Screenshot Mockup */}
          <div className="mt-10 overflow-hidden rounded-[4px] border border-[#bdb9ac] bg-white shadow-[0_6px_22px_rgba(0,0,0,0.09)]">
            {/* Browser chrome */}
            <div className="flex items-center gap-3 border-b border-[#ccc8bc] bg-gradient-to-b from-[#eceae2] to-[#dfddd4] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#b5b0a2] bg-[#d6d2c5]" />
                <span className="h-2.5 w-2.5 rounded-full border border-[#b5b0a2] bg-[#d6d2c5]" />
                <span className="h-2.5 w-2.5 rounded-full border border-[#b5b0a2] bg-[#d6d2c5]" />
              </div>
              <div className="flex-1 rounded-[2px] border border-[#c5c1b4] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#5c5a52]">
                https://app.projex.app/agency/subaccounts
              </div>
              <span className="hidden sm:inline text-[11px] text-[#6e6b62]">
                Logged in as Agency Owner
              </span>
            </div>

            {/* App interior mockup */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Classic grey left menu */}
              <div className="border-b border-[#e2dfd5] bg-[#f4f3ee] p-4 md:col-span-3 md:border-r md:border-b-0">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#7a776d]">
                  Masoom Tech Agency
                </p>
                <ul className="space-y-1 text-[13px]">
                  {[
                    { label: "Overview", active: false },
                    { label: "Client Sub-Accounts (3)", active: true },
                    { label: "Team & Permissions", active: false },
                    { label: "Agency Billing", active: false },
                    { label: "Launchpad Setup", active: false },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className={
                        item.active
                          ? "rounded-[2px] border border-[#c9d7e8] bg-[#e8f0fa] px-2.5 py-1.5 font-semibold text-[#1e4b85]"
                          : "px-2.5 py-1.5 text-[#494842]"
                      }
                    >
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Classic HTML table view */}
              <div className="p-4 sm:p-5 md:col-span-9">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e3da] pb-3">
                  <div>
                    <h2
                      className="text-lg font-bold text-[#1f1f1c]"
                      style={SERIF}
                    >
                      Client Sub-Accounts
                    </h2>
                    <p className="text-[12px] text-[#6b685f]">
                      Click any client to open their funnel builder, CRM
                      pipeline, or Stripe products.
                    </p>
                  </div>
                  <span className="rounded-[2px] border border-[#1b6136] bg-[#2a8c50] px-2.5 py-1 text-[12px] font-semibold text-white">
                    + New Client
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#dcd8cc] bg-[#f8f7f3] text-[11px] uppercase tracking-wide text-[#6b685f]">
                        <th className="px-3 py-2 font-semibold">Client Name</th>
                        <th className="px-3 py-2 font-semibold">Subdomain</th>
                        <th className="px-3 py-2 font-semibold">Stripe</th>
                        <th className="px-3 py-2 font-semibold text-right">
                          Active Funnels
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece9e0]">
                      {[
                        {
                          name: "Northside Dental Clinic",
                          sub: "northside.projex.app",
                          stripe: "Connected",
                          funnels: "4 pages",
                        },
                        {
                          name: "Bakersfield Roofing Co.",
                          sub: "bakersfield.projex.app",
                          stripe: "Connected",
                          funnels: "2 pages",
                        },
                        {
                          name: "Kestrel Print Shop",
                          sub: "kestrel.projex.app",
                          stripe: "Pending",
                          funnels: "1 page",
                        },
                      ].map((row) => (
                        <tr key={row.name} className="hover:bg-[#faf9f5]">
                          <td className="px-3 py-2.5 font-semibold text-[#235293] underline">
                            {row.name}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[12px] text-[#5c5a52]">
                            {row.sub}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className={
                                row.stripe === "Connected"
                                  ? "inline-block rounded-[2px] border border-[#b7dfc4] bg-[#ebf7ef] px-1.5 py-0.5 text-[11px] font-medium text-[#1d6b3a]"
                                  : "inline-block rounded-[2px] border border-[#e3d29b] bg-[#fdf8e3] px-1.5 py-0.5 text-[11px] font-medium text-[#7a5d14]"
                              }
                            >
                              {row.stripe}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#5c5a52]">
                            {row.funnels}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section id="features" className="scroll-mt-24 py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-8 max-w-2xl">
            <h2
              className="text-2xl font-bold text-[#191916] sm:text-3xl"
              style={SERIF}
            >
              What&apos;s actually inside Projex
            </h2>
            <p className="mt-2 text-[14px] text-[#595750]">
              Everything you need to build and hand off client websites, minus
              the gimmicks.
            </p>
          </div>

          <div className="grid grid-cols-1 border-t border-l border-[#d5d2c8] bg-white md:grid-cols-2">
            {FEATURES.map((f, index) => (
              <div
                key={f.title}
                className="border-r border-b border-[#d5d2c8] p-6"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#c9c5b8] bg-[#f4f2eb] font-mono text-[11px] font-bold text-[#4a4842]">
                    {index + 1}
                  </span>
                  <h3 className="text-[16px] font-bold text-[#1c1c19]">
                    {f.title}
                  </h3>
                </div>
                <p className="pl-8 text-[14px] leading-relaxed text-[#525049]">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — classic 3 step strip */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-[#d5d2c8] bg-[#efede6] py-14"
      >
        <div className="mx-auto max-w-5xl px-4">
          <h2
            className="mb-8 text-center text-2xl font-bold text-[#191916] sm:text-3xl"
            style={SERIF}
          >
            How a typical agency sets it up
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                num: "Step 1",
                title: "Create your agency workspace",
                text: "Sign in, add your agency name and logo, and invite your team. Takes under two minutes.",
              },
              {
                num: "Step 2",
                title: "Add a client & build their pages",
                text: "Spin up a sub-account for a client, drag blocks onto their funnel pages, and set up their lead pipeline.",
              },
              {
                num: "Step 3",
                title: "Connect Stripe & publish",
                text: "Link a Stripe account, pick which products are live on the funnel, and share the subdomain URL.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-[3px] border border-[#cfcbb9] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#237a45]">
                  {step.num}
                </p>
                <h3 className="mt-1 text-[16px] font-bold text-[#1a1a17]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#54524b]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          {/* Old-school yellow paper founder note */}
          <div className="mt-10 rounded-[3px] border border-[#dfd5a5] bg-[#fffdf0] p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#857231]">
              A quick note on why we built this
            </p>
            <h3
              className="mt-1.5 text-xl font-bold text-[#222018]"
              style={SERIF}
            >
              Software for agencies shouldn&apos;t feel like flying a cockpit.
            </h3>
            <div className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-[#3e3b30]">
              <p>
                Most website builders and CRMs today bury simple work under
                pop-ups, upsell banners, and complicated menus. When you just
                want to ship a landing page for a local business, wire up a
                contact form, and let them sell two products on Stripe, it
                shouldn&apos;t take an afternoon of glue code.
              </p>
              <p>
                Projex keeps the basics in one clean place: isolated client
                accounts, a visual page builder you can actually understand, a
                plain Kanban board, and direct Stripe Connect checkout.
              </p>
            </div>
            <p className="mt-4 text-[13px] font-semibold text-[#544d33]">
              — Built for people who ship client work
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Table */}
      <section id="pricing" className="scroll-mt-24 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-10 text-center">
            <h2
              className="text-2xl font-bold text-[#191916] sm:text-3xl"
              style={SERIF}
            >
              Simple, flat monthly pricing
            </h2>
            <p className="mt-2 text-[14px] text-[#595750]">
              No per-seat surprises. Start free and upgrade whenever you need
              more sub-accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {pricingCards.map((card) => {
              const isFeatured = card.title === "Unlimited Saas";
              return (
                <div
                  key={card.title}
                  className={
                    isFeatured
                      ? "flex flex-col justify-between overflow-hidden rounded-[3px] border-2 border-[#237a45] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                      : "flex flex-col justify-between overflow-hidden rounded-[3px] border border-[#cfcbb9] bg-white"
                  }
                >
                  <div>
                    {isFeatured ? (
                      <div className="bg-[#237a45] px-4 py-1.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                        Most Popular
                      </div>
                    ) : (
                      <div className="border-b border-[#e8e5dc] bg-[#f8f7f3] px-4 py-1.5 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6e6b62]">
                        {card.title === "Starter" ? "Free Forever" : "Agency"}
                      </div>
                    )}

                    <div className="p-6">
                      <h3
                        className="text-xl font-bold text-[#191916]"
                        style={SERIF}
                      >
                        {card.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-[#636058]">
                        {card.description}
                      </p>

                      <div className="mt-4 flex items-baseline gap-1 border-b border-[#e6e3da] pb-4">
                        <span className="text-4xl font-bold tracking-tight text-[#191916]">
                          {card.price}
                        </span>
                        {card.duration && (
                          <span className="text-[13px] text-[#6e6b62]">
                            / {card.duration}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-[#6b685f]">
                        {card.highlight}
                      </p>
                      <ul className="mt-2.5 space-y-2 text-[13.5px] text-[#3a3934]">
                        {card.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2"
                          >
                            <span className="font-bold text-[#237a45]">
                              &#10003;
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-[#ece9e0] bg-[#faf9f5] p-4">
                    <Link
                      href={
                        card.priceId
                          ? `/agency?plan=${card.priceId}`
                          : "/agency"
                      }
                      className={
                        isFeatured
                          ? "block w-full rounded-[3px] border border-[#1b6136] bg-gradient-to-b from-[#2f9e5b] to-[#237a45] py-2 text-center text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:from-[#298f51] hover:to-[#1e6b3c]"
                          : "block w-full rounded-[3px] border border-[#c5c1b4] bg-gradient-to-b from-[#ffffff] to-[#eeece4] py-2 text-center text-[13.5px] font-semibold text-[#2a2925] hover:from-[#faf9f5] hover:to-[#e5e2d7]"
                      }
                    >
                      {card.title === "Starter"
                        ? "Start for Free"
                        : `Choose ${card.title}`}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plain 2-column FAQ */}
      <section
        id="faq"
        className="scroll-mt-24 border-t border-[#d5d2c8] bg-white py-14"
      >
        <div className="mx-auto max-w-5xl px-4">
          <h2
            className="mb-8 text-2xl font-bold text-[#191916]"
            style={SERIF}
          >
            Common questions
          </h2>

          <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q}>
                <h3 className="text-[15px] font-bold text-[#1b1b18]">
                  {item.q}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#54524b]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Classic Footer */}
      <footer className="border-t border-[#d5d2c8] bg-[#eceae2] py-8 text-[13px] text-[#595750]">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center">
          <div>
            <span
              className="text-base font-bold text-[#1c1c19]"
              style={SERIF}
            >
              Projex
            </span>{" "}
            <span className="text-[#78756b]">
              &copy; {new Date().getFullYear()} &middot; Plain HTML, CSS, and
              PostgreSQL.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="#features" className="underline hover:text-[#111]">
              Features
            </Link>
            <Link href="#pricing" className="underline hover:text-[#111]">
              Pricing
            </Link>
            <Link href="#faq" className="underline hover:text-[#111]">
              FAQ
            </Link>
            <Link href="/agency" className="underline hover:text-[#111]">
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

export const metadata = constructMetadata();
