import BlurPage from "@/components/global/BlurPage";
import { PageContainer } from "@/components/global/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/db";
import {
  getLanesWithTicketAndTags,
  getPipelineDetails,
  updateLanesOrder,
  updateTicketsOrder,
} from "@/lib/queries";
import { LaneDetails } from "@/lib/types";
import { redirect } from "next/navigation";
import React from "react";
import PipelineInfoBar from "../_components/PipelineInfoBar";
import PipelineSettings from "../_components/PipelineSettings";
import PipelineView from "../_components/PipelineView";
import { constructMetadata } from "@/lib/utils";

type Props = {
  params: Promise<{ subAccountId: string; pipelineId: string }>;
};

const PipelinesIdPage = async (props: Props) => {
  const params = await props.params;
  const [pipelineDetails, pipelines, lanes] = await Promise.all([
    getPipelineDetails(params.pipelineId),
    db.pipeline.findMany({
      where: { subAccountId: params.subAccountId },
    }),
    getLanesWithTicketAndTags(params.pipelineId) as Promise<LaneDetails[]>,
  ]);
  if (!pipelineDetails || pipelineDetails.subAccountId !== params.subAccountId)
    return redirect(`/subaccount/${params.subAccountId}/pipelines`);

  return (
    <BlurPage>
      <PageContainer className="max-w-full pb-10">
        <Tabs defaultValue="view" className="w-full space-y-5">
          <div className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <PipelineInfoBar
              pipelineId={params.pipelineId}
              subAccountId={params.subAccountId}
              pipelines={pipelines}
            />
            <TabsList className="h-9 w-fit border border-border/60 bg-muted/40 p-1">
              <TabsTrigger value="view" className="h-7 px-3 text-xs">
                Board
              </TabsTrigger>
              <TabsTrigger value="settings" className="h-7 px-3 text-xs">
                Settings
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="view" className="mt-0">
            <PipelineView
              lanes={lanes}
              pipelineDetails={pipelineDetails}
              pipelineId={params.pipelineId}
              subaccountId={params.subAccountId}
              updateLanesOrder={updateLanesOrder}
              updateTicketsOrder={updateTicketsOrder}
            />
          </TabsContent>
          <TabsContent value="settings" className="mt-0 max-w-2xl">
            <PipelineSettings
              pipelineId={params.pipelineId}
              pipelines={pipelines}
              subaccountId={params.subAccountId}
            />
          </TabsContent>
        </Tabs>
      </PageContainer>
    </BlurPage>
  );
};

export default PipelinesIdPage;

export const metadata = constructMetadata({
  title: "Pipeline - Projex",
});
