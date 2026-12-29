import CircleProgress from "@/components/global/CircleProgress";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { constructMetadata } from "@/lib/utils";
import { AreaChart } from "@tremor/react";
import {
  ClipboardIcon,
  Contact2,
  DollarSign,
  Goal,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import React from "react";

const Page = async (
  props: {
    params: Promise<{
      agencyId: string;
    }>;
    searchParams: Promise<{ code: string }>;
  }
) => {
  const params = await props.params;
  let currency = "USD";
  let sessions;
  let totalClosedSessions;
  let totalPendingSessions;
  let net = 0;
  let potentialIncome = 0;
  let closingRate = 0;
  const currentYear = new Date().getFullYear();
  const startDate = new Date(`${currentYear}-01-01T00:00:00Z`).getTime() / 1000;
  const endDate = new Date(`${currentYear}-12-31T23:59:59Z`).getTime() / 1000;

  const agencyDetails = await db.agency.findUnique({
    where: {
      id: params.agencyId,
    },
  });

  if (!agencyDetails) return;

  const subaccounts = await db.subAccount.findMany({
    where: {
      agencyId: params.agencyId,
    },
  });

  if (agencyDetails.connectAccountId) {
    const response = await stripe.accounts.retrieve({
      stripeAccount: agencyDetails.connectAccountId,
    });

    currency = response.default_currency?.toUpperCase() || "USD";
    const checkoutSessions = await stripe.checkout.sessions.list(
      {
        created: { gte: startDate, lte: endDate },
        limit: 100,
      },
      { stripeAccount: agencyDetails.connectAccountId }
    );
    sessions = checkoutSessions.data;
    totalClosedSessions = checkoutSessions.data
      .filter((session) => session.status === "complete")
      .map((session) => ({
        ...session,
        created: new Date(session.created).toLocaleDateString(),
        amount_total: session.amount_total ? session.amount_total / 100 : 0,
      }));

    totalPendingSessions = checkoutSessions.data
      .filter((session) => session.status === "open")
      .map((session) => ({
        ...session,
        created: new Date(session.created).toLocaleDateString(),
        amount_total: session.amount_total ? session.amount_total / 100 : 0,
      }));
    net = +totalClosedSessions
      .reduce((total, session) => total + (session.amount_total || 0), 0)
      .toFixed(2);

    potentialIncome = +totalPendingSessions
      .reduce((total, session) => total + (session.amount_total || 0), 0)
      .toFixed(2);

    closingRate = +(
      (totalClosedSessions.length / checkoutSessions.data.length) *
      100
    ).toFixed(2);
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-2 py-2 sm:px-4 md:px-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Dashboard
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Revenue, pipeline velocity, and client growth for {currentYear}.
          </p>
        </div>
        <Link
          href={`/agency/${agencyDetails.id}/launchpad`}
          className="inline-flex h-8 w-fit items-center gap-1.5 rounded-md border border-border/60 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/70"
        >
          <ClipboardIcon />
          Launchpad
        </Link>
      </div>

      {/* Inline Stripe Banner when not connected */}
      {!agencyDetails.connectAccountId && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Connect Stripe to unlock live revenue metrics
            </p>
            <p className="text-xs text-muted-foreground">
              Link your Stripe Connect account in Launchpad to sync checkout
              sessions, conversion rates, and payouts.
            </p>
          </div>
          <Link
            href={`/agency/${agencyDetails.id}/launchpad`}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Connect Stripe
          </Link>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border/60 bg-card/80 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Net Income
            </CardDescription>
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-muted/40 text-muted-foreground">
              <DollarSign className="h-3.5 w-3.5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {net ? `${currency} ${net.toFixed(2)}` : `$0.00`}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Settled revenue for {currentYear}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Potential Income
            </CardDescription>
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-muted/40 text-muted-foreground">
              <DollarSign className="h-3.5 w-3.5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {potentialIncome
                ? `${currency} ${potentialIncome.toFixed(2)}`
                : `$0.00`}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Open checkout sessions in {currentYear}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Active Clients
            </CardDescription>
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-muted/40 text-muted-foreground">
              <Contact2 className="h-3.5 w-3.5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {subaccounts.length}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Sub accounts managed by your agency
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-medium">
              Agency Goal
            </CardDescription>
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-muted/40 text-muted-foreground">
              <Goal className="h-3.5 w-3.5" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight tabular-nums">
                {subaccounts.length}
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {agencyDetails.goal}
                </span>
              </span>
              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                {Math.min(
                  100,
                  Math.round(
                    (subaccounts.length / Math.max(1, agencyDetails.goal)) * 100
                  )
                )}
                %
              </span>
            </div>
            <Progress
              className="h-1.5"
              value={Math.min(
                100,
                (subaccounts.length / Math.max(1, agencyDetails.goal)) * 100
              )}
            />
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="border-border/60 bg-card/80 shadow-none xl:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Transaction History
            </CardTitle>
            <CardDescription className="text-xs">
              Completed and pending Stripe checkout volume
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <AreaChart
              className="h-72 text-xs stroke-primary"
              data={[
                ...(totalClosedSessions || []),
                ...(totalPendingSessions || []),
              ]}
              index="created"
              categories={["amount_total"]}
              colors={["primary"]}
              yAxisWidth={40}
              showAnimation={true}
            />
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
            <CardDescription className="text-xs">
              Checkout completion rate
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <CircleProgress
              value={Number.isFinite(closingRate) ? closingRate : 0}
              description={
                <div className="mt-4 grid w-full grid-cols-2 gap-3 pt-2">
                  {sessions && (
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-2.5">
                      <p className="text-[11px] text-muted-foreground">
                        Abandoned
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                        <ShoppingCart className="h-3.5 w-3.5 text-rose-500" />
                        {sessions.length}
                      </div>
                    </div>
                  )}
                  {totalClosedSessions && (
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-2.5">
                      <p className="text-[11px] text-muted-foreground">
                        Won Carts
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                        <ShoppingCart className="h-3.5 w-3.5 text-emerald-500" />
                        {totalClosedSessions.length}
                      </div>
                    </div>
                  )}
                </div>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Page;

export const metadata = constructMetadata({
  title: "Agency - Projex",
});
