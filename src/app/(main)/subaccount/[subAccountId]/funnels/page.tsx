import { getFunnels } from "@/lib/queries";
import React from "react";
import FunnelsDataTable from "./DataTable";
import { Plus } from "lucide-react";
import { columns } from "./Columns";
import FunnelForm from "@/components/forms/FunnelForm";
import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { constructMetadata } from "@/lib/utils";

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
          description="Build, publish, and track high-converting multi-step websites and landing pages."
        />
        <FunnelsDataTable
          actionButtonText={
            <>
              <Plus className="h-3.5 w-3.5" />
              New Funnel
            </>
          }
          modalChildren={<FunnelForm subAccountId={params.subAccountId} />}
          filterValue="name"
          columns={columns}
          data={funnels}
        />
      </PageContainer>
    </BlurPage>
  );
};

export default Funnels;

export const metadata = constructMetadata({
  title: "Funnels - Projex",
});
