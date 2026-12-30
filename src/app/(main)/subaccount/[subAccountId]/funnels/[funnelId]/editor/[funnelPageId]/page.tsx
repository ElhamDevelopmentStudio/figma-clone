import { db } from "@/lib/db";
import EditorProvider from "@/providers/editor/editor-provider";
import { redirect } from "next/navigation";
import React from "react";
import FunnelEditorNavigation from "./_components/FunnelEditorNavigation";
import StudioLeftPanel from "./_components/StudioLeftPanel";
import StudioInspector from "./_components/StudioInspector";
import EditorBreadcrumbBar from "./_components/EditorBreadcrumbBar";
import FunnelEditor from "./_components/funnel-editor";
import EditorResponsiveDrawers from "./_components/EditorResponsiveDrawers";

type Props = {
  params: Promise<{
    subAccountId: string;
    funnelId: string;
    funnelPageId: string;
  }>;
};

const EditorPage = async (props: Props) => {
  const params = await props.params;
  const [funnelPageDetails, funnelPages] = await Promise.all([
    db.funnelPage.findFirst({
      where: {
        id: params.funnelPageId,
        funnelId: params.funnelId,
        Funnel: { subAccountId: params.subAccountId },
      },
    }),
    db.funnelPage.findMany({
      where: {
        funnelId: params.funnelId,
        Funnel: { subAccountId: params.subAccountId },
      },
      orderBy: { order: "asc" },
      select: { id: true, name: true, pathName: true, order: true },
    }),
  ]);

  if (!funnelPageDetails) {
    return redirect(
      `/subaccount/${params.subAccountId}/funnels/${params.funnelId}`
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background overflow-hidden">
      <EditorProvider
        subAccountId={params.subAccountId}
        funnelId={params.funnelId}
        pageDetails={funnelPageDetails}
      >
        <FunnelEditorNavigation
          subAccountId={params.subAccountId}
          funnelId={params.funnelId}
          funnelPageDetails={funnelPageDetails}
          funnelPages={funnelPages}
        />

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <StudioLeftPanel subAccountId={params.subAccountId} />
          <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto bg-muted/30 obsidian-grid p-4 sm:p-6 flex justify-center items-start">
              <FunnelEditor funnelPageId={params.funnelPageId} />
            </div>
            <EditorBreadcrumbBar />
          </div>
          <StudioInspector funnelPages={funnelPages} />
        </div>
        <EditorResponsiveDrawers
          subAccountId={params.subAccountId}
          funnelPages={funnelPages}
        />
      </EditorProvider>
    </div>
  );
};

export default EditorPage;
