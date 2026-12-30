import { Separator } from "@/components/ui/separator";
import { addOnProducts, pricingCards } from "@/lib/constants";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import React from "react";
import PricingCard from "./_components/PricingCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import clsx from "clsx";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  params: Promise<{
    agencyId: string;
  }>;
};

const BillingPage = async (props: Props) => {
  const params = await props.params;
  const [addOns, agencySubscription, prices] = await Promise.all([
    stripe.products
      .list({
        ids: addOnProducts.map((product) => product.id),
        expand: ["data.default_price"],
      })
      .catch(() => ({ data: [] as any[] })),
    db.agency.findUnique({
      where: {
        id: params.agencyId,
      },
      select: {
        customerId: true,
        Subscription: true,
      },
    }),
    stripe.prices
      .list({
        product: process.env.NEXT_PLURA_PRODUCT_ID,
        active: true,
      })
      .catch(() => ({ data: [] as any[] })),
  ]);

  const currentPlanDetails = pricingCards.find(
    (c) => c.priceId === agencySubscription?.Subscription?.priceId
  );

  let chargesData: {
    description: string | null;
    id: string;
    date: string;
    status: string;
    amount: string;
  }[] = [];

  if (agencySubscription?.customerId) {
    try {
      const charges = await stripe.charges.list({
        limit: 50,
        customer: agencySubscription.customerId,
      });
      chargesData = charges.data.map((charge) => ({
        description: charge.description,
        id: charge.id,
        date: `${new Date(charge.created * 1000).toLocaleTimeString()} ${new Date(
          charge.created * 1000
        ).toLocaleDateString()}`,
        status: "Paid",
        amount: `$${charge.amount / 100}`,
      }));
    } catch {
      chargesData = [];
    }
  }

  const allCharges = chargesData;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-2 py-2 sm:px-4 md:px-6 pb-12">
      <div className="space-y-1 border-b border-border/60 pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Billing
        </h1>
        <p className="text-[13px] text-muted-foreground">
          Manage your agency subscription, add-ons, and invoice history.
        </p>
      </div>

      {/* Current Plan & Add-ons */}
      <section className="space-y-3">
        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Current Plan & Add-ons
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PricingCard
            planExists={agencySubscription?.Subscription?.active === true}
            prices={prices.data}
            customerId={agencySubscription?.customerId || ""}
            amt={
              agencySubscription?.Subscription?.active === true
                ? currentPlanDetails?.price || "$0"
                : "$0"
            }
            buttonCta={
              agencySubscription?.Subscription?.active === true
                ? "Change Plan"
                : "Upgrade Plan"
            }
            highlightDescription="Modify your subscription tier at any time. Questions? Contact support@projex.com."
            highlightTitle="Plan Options"
            description={
              agencySubscription?.Subscription?.active === true
                ? currentPlanDetails?.description || "Your active agency plan."
                : "Pick a plan that scales with your agency."
            }
            duration="/ month"
            features={
              agencySubscription?.Subscription?.active === true
                ? currentPlanDetails?.features ||
                  pricingCards.find((pricing) => pricing.title === "Starter")
                    ?.features ||
                  []
                : pricingCards.find((pricing) => pricing.title === "Starter")
                    ?.features || []
            }
            title={
              agencySubscription?.Subscription?.active === true
                ? currentPlanDetails?.title || "Starter"
                : "Starter"
            }
          />
          {addOns.data.map((addOn) => (
            <PricingCard
              planExists={agencySubscription?.Subscription?.active === true}
              prices={prices.data}
              customerId={agencySubscription?.customerId || ""}
              key={addOn.id}
              amt={
                //@ts-ignore
                addOn.default_price?.unit_amount
                  ? //@ts-ignore
                    `$${addOn.default_price.unit_amount / 100}`
                  : "$0"
              }
              buttonCta="Subscribe"
              description="Dedicated support line & shared Slack/Teams channel."
              duration="/ month"
              features={[
                "Direct engineering support",
                "Priority bug & feature triage",
              ]}
              title="24/7 Priority Support"
              highlightTitle="Priority Support Add-on"
              highlightDescription="Skip the queue with dedicated support whenever your agency needs help."
            />
          ))}
        </div>
      </section>

      {/* Payment History */}
      <section className="space-y-3">
        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Payment History
        </h2>
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card/80">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60 hover:bg-transparent">
                <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Description
                </TableHead>
                <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Date
                </TableHead>
                <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Amount
                </TableHead>
                <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Invoice ID
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!!allCharges.length &&
                allCharges.map((charge) => (
                  <TableRow
                    key={charge.id}
                    className="border-border/50 transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="py-3 text-[13px] font-medium">
                      {charge.description || "Subscription payment"}
                    </TableCell>
                    <TableCell className="py-3 text-xs text-muted-foreground tabular-nums">
                      {format(new Date(charge.date), "dd MMM yyyy, hh:mm a")}
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge
                        variant="outline"
                        className={cn("text-[11px] font-medium", {
                          "border-emerald-500/25 bg-emerald-500/10 text-emerald-500":
                            charge.status.toLowerCase() === "paid",
                          "border-amber-500/25 bg-amber-500/10 text-amber-500":
                            charge.status.toLowerCase() === "pending",
                          "border-destructive/30 bg-destructive/10 text-destructive":
                            charge.status.toLowerCase() === "failed",
                        })}
                      >
                        {charge.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-[13px] font-medium tabular-nums">
                      {charge.amount}.00
                    </TableCell>
                    <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                      {charge.id}
                    </TableCell>
                  </TableRow>
                ))}
              {!allCharges.length && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-12 text-center text-xs text-muted-foreground"
                  >
                    No charges recorded yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
};

export default BillingPage;
