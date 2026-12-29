import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { constructMetadata, getStripeOAuthLink } from "@/lib/utils";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Smartphone,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

type Props = {
  params: Promise<{
    agencyId: string;
  }>;
  searchParams: Promise<{
    code: string;
  }>;
};

const LaunchPad = async (props: Props) => {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const agencyDetails = await db.agency.findUnique({
    where: {
      id: params.agencyId,
    },
  });

  if (!agencyDetails) return;

  const allDetailsExist = Boolean(
    agencyDetails.address &&
      agencyDetails.agencyLogo &&
      agencyDetails.city &&
      agencyDetails.companyEmail &&
      agencyDetails.companyPhone &&
      agencyDetails.country &&
      agencyDetails.name &&
      agencyDetails.state &&
      agencyDetails.zipCode
  );

  const stripeOAuthLink = getStripeOAuthLink(
    `agency`,
    `launchpad___${agencyDetails.id}`
  );

  let connectedStripeAccount = false;

  if (searchParams.code) {
    if (!agencyDetails.connectAccountId) {
      try {
        const response = await stripe.oauth.token({
          grant_type: "authorization_code",
          code: searchParams.code,
        });
        await db.agency.update({
          where: { id: params.agencyId },
          data: { connectAccountId: response.stripe_user_id },
        });
        connectedStripeAccount = true;
      } catch (error) {
        console.log("🔴 Could not connect stripe account", error);
      }
    }
  }

  const isStripeConnected = Boolean(
    agencyDetails.connectAccountId || connectedStripeAccount
  );
  const completedCount = (isStripeConnected ? 1 : 0) + (allDetailsExist ? 1 : 0);
  const totalSteps = 3;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  return (
    <PageContainer className="max-w-3xl pb-12">
      <PageHeader
        title="Launchpad"
        description="Complete these setup steps to get your agency workspace ready for clients."
      />

      {/* Progress summary card */}
      <div className="rounded-xl border border-border/60 bg-card/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">Setup progress</span>
          <span className="text-muted-foreground tabular-nums">
            {completedCount} of {totalSteps} completed
          </span>
        </div>
        <Progress value={progressPercent} className="h-1.5" />
      </div>

      {/* Checklist */}
      <div className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60 bg-card/80">
        {/* Step 1: Mobile shortcut */}
        <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Save shortcut to your mobile device
              </p>
              <p className="text-xs text-muted-foreground">
                Add Projex to your home screen for quick access on iOS or
                Android.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-fit shrink-0 text-xs border-border/70"
          >
            Start
          </Button>
        </div>

        {/* Step 2: Stripe Connect */}
        <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
              <CreditCard className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Connect your Stripe account
              </p>
              <p className="text-xs text-muted-foreground">
                Accept payments, sync revenue metrics, and enable client
                payouts.
              </p>
            </div>
          </div>
          {isStripeConnected ? (
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Connected
            </span>
          ) : (
            <Link
              href={stripeOAuthLink}
              className="inline-flex h-8 w-fit shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Connect
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Step 3: Business details */}
        <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40 text-muted-foreground">
              {agencyDetails.agencyLogo ? (
                <Image
                  src={agencyDetails.agencyLogo}
                  alt={agencyDetails.name}
                  fill
                  sizes="40px"
                  className="object-contain p-1"
                />
              ) : (
                <Building2 className="h-4 w-4" />
              )}
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Fill in all your business details
              </p>
              <p className="text-xs text-muted-foreground">
                Keep your agency profile, logo, and contact information up to
                date.
              </p>
            </div>
          </div>
          {allDetailsExist ? (
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </span>
          ) : (
            <Link
              href={`/agency/${params.agencyId}/settings`}
              className="inline-flex h-8 w-fit shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Complete
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default LaunchPad;

export const metadata = constructMetadata({
  title: "Launchpad - Projex",
});
