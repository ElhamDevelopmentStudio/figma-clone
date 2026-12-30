import {
  getAutomationById,
  getWorkspaceResourcesForAutomations,
} from "@/lib/automations/actions";
import { redirect } from "next/navigation";
import React from "react";
import WorkflowStudio from "./_components/WorkflowStudio";

type Props = {
  params: Promise<{
    subAccountId: string;
    automationId: string;
  }>;
};

const AutomationStudioPage = async (props: Props) => {
  const { subAccountId, automationId } = await props.params;

  const [automation, resources] = await Promise.all([
    getAutomationById(automationId),
    getWorkspaceResourcesForAutomations(subAccountId),
  ]);

  if (!automation || automation.subAccountId !== subAccountId) {
    return redirect(`/subaccount/${subAccountId}/automations`);
  }

  return (
    <WorkflowStudio
      subAccountId={subAccountId}
      initialAutomation={automation}
      resources={resources}
    />
  );
};

export default AutomationStudioPage;
