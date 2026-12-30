import BlurPage from "@/components/global/BlurPage";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { constructMetadata } from "@/lib/utils";
import React from "react";
import SubaccountCommandCenter from "./_components/SubaccountCommandCenter";

type Props = {
  params: Promise<{ subAccountId: string }>;
  searchParams: Promise<{ code: string }>;
};

const SubaccountPageId = async (props: Props) => {
  const params = await props.params;
  let currency = "$";
  let net = 0;
  let potentialIncome = 0;
  let closingRate = 0;
  let wonCount = 0;
  let abandonedCount = 0;
  let sessions: {
    id: string;
    email: string;
    created: string;
    amount_total: number;
    status: string | null;
  }[] = [];

  const [subaccountDetails, funnels] = await Promise.all([
    db.subAccount.findUnique({
      where: {
        id: params.subAccountId,
      },
    }),
    db.funnel.findMany({
      where: { subAccountId: params.subAccountId },
      select: {
        id: true,
        name: true,
        subDomainName: true,
        FunnelPages: {
          select: { visits: true },
        },
      },
    }),
  ]);

  if (!subaccountDetails) return null;

  const currentYear = new Date().getFullYear();
  const startDate = new Date(`${currentYear}-01-01T00:00:00Z`).getTime() / 1000;
  const endDate = new Date(`${currentYear}-12-31T23:59:59Z`).getTime() / 1000;

  if (subaccountDetails.connectAccountId) {
    try {
      const [response, checkoutSessions] = await Promise.all([
        stripe.accounts.retrieve({
          stripeAccount: subaccountDetails.connectAccountId,
        }),
        stripe.checkout.sessions.list(
          {
            created: { gte: startDate, lte: endDate },
            limit: 100,
          },
          { stripeAccount: subaccountDetails.connectAccountId }
        ),
      ]);
      currency =
        response.default_currency?.toUpperCase() === "USD"
          ? "$"
          : `${response.default_currency?.toUpperCase() || "USD"} `;

      sessions = checkoutSessions.data.map((s) => ({
        id: s.id,
        email: s.customer_details?.email || "",
        created: new Date(s.created * 1000).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        amount_total: s.amount_total ? s.amount_total / 100 : 0,
        status: s.status,
      }));

      const closed = sessions.filter((s) => s.status === "complete");
      const pending = sessions.filter(
        (s) => s.status === "open" || s.status === "expired"
      );

      wonCount = closed.length;
      abandonedCount = Math.max(0, sessions.length - closed.length);
      net = +closed.reduce((t, s) => t + s.amount_total, 0).toFixed(2);
      potentialIncome = +pending
        .reduce((t, s) => t + s.amount_total, 0)
        .toFixed(2);
      closingRate =
        sessions.length > 0
          ? +((closed.length / sessions.length) * 100).toFixed(1)
          : 0;
    } catch (error) {
      console.log("Subaccount Stripe metrics skipped:", error);
    }
  }

  const funnelMetrics = funnels.map((f) => ({
    id: f.id,
    name: f.name,
    subDomainName: f.subDomainName,
    pageCount: f.FunnelPages.length,
    totalVisits: f.FunnelPages.reduce((sum, p) => sum + p.visits, 0),
  }));

  return (
    <BlurPage>
      <SubaccountCommandCenter
        subAccountId={subaccountDetails.id}
        subAccountName={subaccountDetails.name}
        currentYear={currentYear}
        currency={currency}
        net={net}
        potentialIncome={potentialIncome}
        closingRate={closingRate}
        wonCount={wonCount}
        abandonedCount={abandonedCount}
        isStripeConnected={Boolean(subaccountDetails.connectAccountId)}
        sessions={sessions}
        funnels={funnelMetrics}
      />
    </BlurPage>
  );
};

export default SubaccountPageId;

export const metadata = constructMetadata({
  title: "Workspace Overview - Projex",
});
