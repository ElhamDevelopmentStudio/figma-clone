import BlurPage from "@/components/global/BlurPage";
import CircleProgress from "@/components/global/CircleProgress";
import PipelineValue from "@/components/global/PipelineValue";
import SubaccountFunnelChart from "@/components/global/SubaccountFunnelChart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { constructMetadata } from "@/lib/utils";
import { AreaChart, BadgeDelta } from "@tremor/react";
import {
  ClipboardIcon,
  Contact2,
  DollarSign,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import React from "react";

type Props = {
  params: Promise<{ subAccountId: string }>;
  searchParams: Promise<{
    code: string;
  }>;
};

const SubaccountPageId = async (props: Props) => {
  const params = await props.params;
  let currency = "USD";
  let sessions;
  let totalClosedSessions;
  let totalPendingSessions;
  let net = 0;
  let potentialIncome = 0;
  let closingRate = 0;

  const subaccountDetails = await db.subAccount.findUnique({
    where: {
      id: params.subAccountId,
    },
  });

  const currentYear = new Date().getFullYear();
  const startDate = new Date(`${currentYear}-01-01T00:00:00Z`).getTime() / 1000;
  const endDate = new Date(`${currentYear}-12-31T23:59:59Z`).getTime() / 1000;

  if (!subaccountDetails) return;

  if (subaccountDetails.connectAccountId) {
    const response = await stripe.accounts.retrieve({
      stripeAccount: subaccountDetails.connectAccountId,
    });
    currency = response.default_currency?.toUpperCase() || "USD";
    const checkoutSessions = await stripe.checkout.sessions.list(
      { created: { gte: startDate, lte: endDate }, limit: 100 },
      {
        stripeAccount: subaccountDetails.connectAccountId,
      }
    );
    sessions = checkoutSessions.data.map((session) => ({
      ...session,
      created: new Date(session.created).toLocaleDateString(),
      amount_total: session.amount_total ? session.amount_total / 100 : 0,
    }));

    totalClosedSessions = checkoutSessions.data
      .filter((session) => session.status === "complete")
      .map((session) => ({
        ...session,
        created: new Date(session.created).toLocaleDateString(),
        amount_total: session.amount_total ? session.amount_total / 100 : 0,
      }));

    totalPendingSessions = checkoutSessions.data
      .filter(
        (session) => session.status === "open" || session.status === "expired"
      )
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

  const funnels = await db.funnel.findMany({
    where: {
      subAccountId: params.subAccountId,
    },
    include: {
      FunnelPages: true,
    },
  });

  const funnelPerformanceMetrics = funnels.map((funnel) => ({
    ...funnel,
    totalFunnelVisits: funnel.FunnelPages.reduce(
      (total, page) => total + page.visits,
      0
    ),
  }));

  return (
    <BlurPage>
      <div className="mx-auto w-full max-w-7xl space-y-6 px-2 py-2 sm:px-4 md:px-6 pb-12">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Dashboard
            </h1>
            <p className="text-[13px] text-muted-foreground">
              Revenue, pipeline value, funnel traffic, and checkout activity for{" "}
              {currentYear}.
            </p>
          </div>
          <Link
            href={`/subaccount/${subaccountDetails.id}/launchpad`}
            className="inline-flex h-8 w-fit items-center gap-1.5 rounded-md border border-border/60 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/70"
          >
            <ClipboardIcon />
            Launchpad
          </Link>
        </div>

        {/* Inline Stripe Connect banner */}
        {!subaccountDetails.connectAccountId && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Connect Stripe to track live checkout revenue
              </p>
              <p className="text-xs text-muted-foreground">
                Link this sub account&apos;s Stripe account in Launchpad to
                display sales metrics and transactions.
              </p>
            </div>
            <Link
              href={`/subaccount/${subaccountDetails.id}/launchpad`}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Connect Stripe
            </Link>
          </div>
        )}

        {/* KPI Row */}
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
                <Contact2 className="h-3.5 w-3.5" />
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

          <PipelineValue subaccountId={params.subAccountId} />

          <Card className="border-border/60 bg-card/80 shadow-none">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium">
                Conversions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CircleProgress
                value={Number.isFinite(closingRate) ? closingRate : 0}
                description={
                  <div className="mt-3 grid w-full grid-cols-2 gap-2">
                    {sessions && (
                      <div className="rounded-md border border-border/50 bg-muted/20 p-2">
                        <p className="text-[10px] text-muted-foreground">
                          Opened
                        </p>
                        <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold tabular-nums">
                          <ShoppingCart className="h-3 w-3 text-rose-500" />
                          {sessions.length}
                        </div>
                      </div>
                    )}
                    {totalClosedSessions && (
                      <div className="rounded-md border border-border/50 bg-muted/20 p-2">
                        <p className="text-[10px] text-muted-foreground">
                          Won
                        </p>
                        <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold tabular-nums">
                          <ShoppingCart className="h-3 w-3 text-emerald-500" />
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

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="border-border/60 bg-card/80 shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Funnel Performance
              </CardTitle>
              <CardDescription className="text-xs">
                Total page visits across all published funnels
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col justify-between gap-4 pt-2 text-xs text-muted-foreground">
              <SubaccountFunnelChart data={funnelPerformanceMetrics} />
              <p>Hover any slice to inspect individual funnel page visits.</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 shadow-none xl:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Checkout Activity
              </CardTitle>
              <CardDescription className="text-xs">
                Checkout session volume over time
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <AreaChart
                className="h-72 text-xs stroke-primary"
                data={sessions || []}
                index="created"
                categories={["amount_total"]}
                colors={["primary"]}
                yAxisWidth={40}
                showAnimation={true}
              />
            </CardContent>
          </Card>
        </div>

        {/* Transaction History */}
        <Card className="overflow-hidden border-border/60 bg-card/80 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 py-3.5">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">
                Transaction History
              </CardTitle>
              <BadgeDelta
                className="rounded-full bg-transparent"
                deltaType="moderateIncrease"
                isIncreasePositive={true}
                size="xs"
              >
                +12.3%
              </BadgeDelta>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[380px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card">
                  <TableRow className="border-border/60 hover:bg-transparent">
                    <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Email
                    </TableHead>
                    <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Created Date
                    </TableHead>
                    <TableHead className="h-10 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Value
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {totalClosedSessions && totalClosedSessions.length > 0 ? (
                    totalClosedSessions.map((session) => (
                      <TableRow
                        key={session.id}
                        className="border-border/50 transition-colors hover:bg-muted/30"
                      >
                        <TableCell className="py-3 text-[13px] font-medium">
                          {session.customer_details?.email || "—"}
                        </TableCell>
                        <TableCell className="py-3">
                          <Badge
                            variant="outline"
                            className="border-emerald-500/25 bg-emerald-500/10 text-[11px] font-medium text-emerald-500"
                          >
                            Paid
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 text-xs text-muted-foreground tabular-nums">
                          {new Date(session.created).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="py-3 text-right text-[13px] font-medium tabular-nums">
                          <span className="mr-1 text-xs text-muted-foreground">
                            {currency}
                          </span>
                          <span className="text-emerald-500">
                            {session.amount_total}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-12 text-center text-xs text-muted-foreground"
                      >
                        No completed transactions yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </BlurPage>
  );
};

export default SubaccountPageId;

export const metadata = constructMetadata({
  title: "Dashboard - Projex",
});
