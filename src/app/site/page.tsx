import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MaxWidthWrapper from "@/components/ui/max-width-wrapper";
import { HeroContainerScroll } from "@/components/ui/HeroContainerScroll";
import { BackgroundBeams } from "@/components/modules/landing/BackgroundBeams";
import HoverPriceCard from "@/components/modules/landing/HoverPriceCard";
import { InfiniteMovingCards } from "@/components/modules/landing/InfiniteMovingCard";
import { StickyScroll } from "@/components/modules/landing/StickyScroll";
import { constructMetadata } from "@/lib/utils";

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background pt-14 text-foreground">
      {/* Hero */}
      <section className="relative w-full overflow-hidden border-b border-border/50">
        <MaxWidthWrapper>
          <HeroContainerScroll />
        </MaxWidthWrapper>
        <BackgroundBeams />
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 py-20 md:py-28">
        <MaxWidthWrapper className="flex flex-col items-center gap-3">
          <span className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Pricing
          </span>
          <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            Simple, transparent plans
          </h2>
          <p className="max-w-lg text-center text-sm text-muted-foreground">
            Start free and scale as your agency grows. Upgrade or change plans
            at any time from billing settings.
          </p>
          <div className="mt-6 w-full">
            <HoverPriceCard />
          </div>
        </MaxWidthWrapper>
      </section>

      {/* Social proof / marquee */}
      <section className="w-full border-y border-border/50 bg-card/30 py-10">
        <InfiniteMovingCards pauseOnHover={false} speed="slow" />
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16 w-full py-20 md:py-28">
        <MaxWidthWrapper>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Platform
            </span>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for modern agencies
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              Multi-tenant client workspaces, visual funnel publishing, CRM
              pipelines, and Stripe Connect billing — unified in one workspace.
            </p>
          </div>
        </MaxWidthWrapper>
        <div className="py-10">
          <StickyScroll />
        </div>
      </section>

      {/* Final CTA */}
      <section
        id="join"
        className="relative flex min-h-[26rem] w-full flex-col items-center justify-center overflow-hidden border-t border-border/50 px-4 py-20 antialiased"
      >
        <div className="relative z-10 mx-auto max-w-xl text-center space-y-4">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Ready to launch your agency?
          </h2>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            Create your agency workspace in minutes and onboard your first
            client sub account with zero friction.
          </p>
          <div className="pt-2">
            <Link
              href="/agency"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <BackgroundBeams />
      </section>
    </div>
  );
};

export default HomePage;

export const metadata = constructMetadata();
