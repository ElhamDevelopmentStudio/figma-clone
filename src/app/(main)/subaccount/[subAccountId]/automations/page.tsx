import BlurPage from "@/components/global/BlurPage";
import {
  getSubaccountAutomations,
  getSubaccountExecutions,
} from "@/lib/automations/actions";
import React from "react";
import AutomationsHub from "./_components/AutomationsHub";

type Props = {
  params: Promise<{ subAccountId: string }>;
};

const AutomationsPage = async (props: Props) => {
  const { subAccountId } = await props.params;
  const [automations, executions] = await Promise.all([
    getSubaccountAutomations(subAccountId),
    getSubaccountExecutions(subAccountId, 30),
  ]);

  return (
    <BlurPage>
      <AutomationsHub
        subAccountId={subAccountId}
        initialAutomations={automations}
        initialExecutions={executions}
      />
    </BlurPage>
  );
};

export default AutomationsPage;
