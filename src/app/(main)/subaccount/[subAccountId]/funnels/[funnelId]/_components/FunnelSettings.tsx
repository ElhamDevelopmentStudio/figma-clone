import React from "react";
import Link from "next/link";
import { Funnel } from "@prisma/client";
import { CreditCard } from "lucide-react";
import { db } from "@/lib/db";
import { getConnectAccountProducts } from "@/lib/stripe/stripe-actions";
import FunnelForm from "@/components/forms/FunnelForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import FunnelProductsTable from "./FunnelProductsTable";

interface FunnelSettingsProps {
  subaccountId: string;
  defaultData: Funnel;
}

const FunnelSettings: React.FC<FunnelSettingsProps> = async ({
  subaccountId,
  defaultData,
}) => {
  const subaccountDetails = await db.subAccount.findUnique({
    where: {
      id: subaccountId,
    },
  });

  if (!subaccountDetails) return null;

  const products = subaccountDetails.connectAccountId
    ? await getConnectAccountProducts(subaccountDetails.connectAccountId)
    : [];

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
      <Card className="xl:col-span-7 border-border/80 bg-background/70 shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">
            Funnel Products
          </CardTitle>
          <CardDescription className="text-xs">
            Create one-time or recurring products right here, or toggle which
            products are available on this funnel&apos;s checkout.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {subaccountDetails.connectAccountId ? (
            <FunnelProductsTable
              defaultData={defaultData}
              products={products}
              connectAccountId={subaccountDetails.connectAccountId}
            />
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.05] p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <CreditCard className="h-4 w-4 text-amber-500" />
                Connect Stripe to sell products
              </div>
              <p className="text-xs text-muted-foreground">
                Link this sub account&apos;s Stripe Connect account in Launchpad
                to create products and enable checkout.
              </p>
              <Link
                href={`/subaccount/${subaccountId}/launchpad`}
                className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Open Launchpad
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="xl:col-span-5">
        <FunnelForm subAccountId={subaccountId} defaultData={defaultData} />
      </div>
    </div>
  );
};

export default FunnelSettings;
