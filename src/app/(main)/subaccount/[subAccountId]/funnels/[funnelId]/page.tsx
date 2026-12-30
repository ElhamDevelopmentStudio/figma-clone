import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getFunnel } from "@/lib/queries";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";
import FunnelSettings from "./_components/FunnelSettings";
import FunnelSteps from "./_components/FunnelSteps";
import FunnelConversionAnalytics from "./_components/FunnelConversionAnalytics";
import { constructMetadata } from "@/lib/utils";

type Props = {
  params: Promise<{
    funnelId: string;
    subAccountId: string;
  }>;
};

const FunnelIdPage = async (props: Props) => {
  const params = await props.params;
  const funnelPages = await getFunnel(params.funnelId);

  if (!funnelPages || funnelPages.subAccountId !== params.subAccountId)
    return redirect(`/subaccount/${params.subAccountId}/funnels`);

  return (
    <BlurPage>
      <PageContainer className="pb-12">
        <Link
          href={`/subaccount/${params.subAccountId}/funnels`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Funnels
        </Link>

        <PageHeader
          title={funnelPages.name}
          description={
            funnelPages.subDomainName
              ? `Published subdomain: ${funnelPages.subDomainName}.${process.env.NEXT_PUBLIC_DOMAIN}`
              : "Configure funnel steps, pages, and domain settings."
          }
        />

        <Tabs defaultValue="steps" className="w-full space-y-6">
          <TabsList className="h-9 border border-border/60 bg-muted/40 p-1">
            <TabsTrigger value="steps" className="h-7 px-3 text-xs">
              Steps
            </TabsTrigger>
            <TabsTrigger value="analytics" className="h-7 px-3 text-xs">
              Analytics &amp; A/B
            </TabsTrigger>
            <TabsTrigger value="settings" className="h-7 px-3 text-xs">
              Settings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="steps" className="mt-0">
            <FunnelSteps
              funnel={funnelPages}
              subaccountId={params.subAccountId}
              pages={funnelPages.FunnelPages}
              funnelId={params.funnelId}
            />
          </TabsContent>
          <TabsContent value="analytics" className="mt-0">
            <FunnelConversionAnalytics pages={funnelPages.FunnelPages} />
          </TabsContent>
          <TabsContent value="settings" className="mt-0">
            <FunnelSettings
              subaccountId={params.subAccountId}
              defaultData={funnelPages}
            />
          </TabsContent>
        </Tabs>
      </PageContainer>
    </BlurPage>
  );
};

export default FunnelIdPage;

export const metadata = constructMetadata({
  title: "Funnel - Projex",
});
