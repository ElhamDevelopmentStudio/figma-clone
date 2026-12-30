import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { constructMetadata } from "@/lib/utils";
import React from "react";
import AgencyCommandCenter from "./_components/AgencyCommandCenter";

const Page = async (props: {
  params: Promise<{ agencyId: string }>;
  searchParams: Promise<{ code: string }>;
}) => {
  const params = await props.params;
  let currency = "$";
  let net = 0;
  let potentialIncome = 0;
  let closingRate = 0;
  let wonCount = 0;
  let abandonedCount = 0;
  let transactions: {
    id: string;
    created: string;
    amount_total: number;
    status: string | null;
  }[] = [];

  const currentYear = new Date().getFullYear();
  const startDate = new Date(`${currentYear}-01-01T00:00:00Z`).getTime() / 1000;
  const endDate = new Date(`${currentYear}-12-31T23:59:59Z`).getTime() / 1000;

  const [agencyDetails, subaccounts] = await Promise.all([
    db.agency.findUnique({
      where: {
        id: params.agencyId,
      },
    }),
    db.subAccount.findMany({
      where: {
        agencyId: params.agencyId,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  if (!agencyDetails) return null;

  if (agencyDetails.connectAccountId) {
    try {
      const [response, checkoutSessions] = await Promise.all([
        stripe.accounts.retrieve({
          stripeAccount: agencyDetails.connectAccountId,
        }),
        stripe.checkout.sessions.list(
          {
            created: { gte: startDate, lte: endDate },
            limit: 100,
          },
          { stripeAccount: agencyDetails.connectAccountId }
        ),
      ]);

      currency =
        response.default_currency?.toUpperCase() === "USD"
          ? "$"
          : `${response.default_currency?.toUpperCase() || "USD"} `;

      const closed = checkoutSessions.data
        .filter((s) => s.status === "complete")
        .map((s) => ({
          id: s.id,
          created: new Date(s.created * 1000).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
          amount_total: s.amount_total ? s.amount_total / 100 : 0,
          status: s.status,
        }));

      const pending = checkoutSessions.data
        .filter((s) => s.status === "open")
        .map((s) => ({
          id: s.id,
          created: new Date(s.created * 1000).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
          amount_total: s.amount_total ? s.amount_total / 100 : 0,
          status: s.status,
        }));

      wonCount = closed.length;
      abandonedCount = Math.max(0, checkoutSessions.data.length - closed.length);
      net = +closed.reduce((t, s) => t + s.amount_total, 0).toFixed(2);
      potentialIncome = +pending
        .reduce((t, s) => t + s.amount_total, 0)
        .toFixed(2);
      closingRate =
        checkoutSessions.data.length > 0
          ? +((closed.length / checkoutSessions.data.length) * 100).toFixed(1)
          : 0;
      transactions = [...closed, ...pending];
    } catch (error) {
      console.log("Stripe metrics fetch skipped:", error);
    }
  }

  return (
    <AgencyCommandCenter
      agencyId={agencyDetails.id}
      agencyName={agencyDetails.name}
      currentYear={currentYear}
      currency={currency}
      net={net}
      potentialIncome={potentialIncome}
      closingRate={closingRate}
      wonCount={wonCount}
      abandonedCount={abandonedCount}
      goal={agencyDetails.goal}
      isStripeConnected={Boolean(agencyDetails.connectAccountId)}
      transactions={transactions}
      subaccounts={subaccounts.map((s) => ({
        id: s.id,
        name: s.name,
        subAccountLogo: s.subAccountLogo,
        companyEmail: s.companyEmail,
        address: s.address,
        city: s.city,
      }))}
    />
  );
};

export default Page;

export const metadata = constructMetadata({
  title: "Command Center - Projex",
});
