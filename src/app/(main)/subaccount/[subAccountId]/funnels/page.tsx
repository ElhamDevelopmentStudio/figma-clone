import { getFunnels } from "@/lib/queries";
import React from "react";
import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { constructMetadata } from "@/lib/utils";
import FunnelsGallery from "./_components/FunnelsGallery";

const Funnels = async (props: {
  params: Promise<{ subAccountId: string }>;
}) => {
  const params = await props.params;
  const funnels = await getFunnels(params.subAccountId);
  if (!funnels) return null;

  return (
    <BlurPage>
      <PageContainer className="pb-12">
        <PageHeader
          title="Funnels"
          description="Build, publish, and track high-converting multi-step websites and checkout flows."
        />
        <FunnelsGallery funnels={funnels} subAccountId={params.subAccountId} />
      </PageContainer>
    </BlurPage>
  );
};

export default Funnels;

export const metadata = constructMetadata({
  title: "Funnels - Projex",
});
