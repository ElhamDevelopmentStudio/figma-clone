import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { getAuthUserDetails } from "@/lib/queries";
import { constructMetadata } from "@/lib/utils";
import React from "react";
import CreateSubAccount from "./_components/CreateSubAccount";
import SubAccountsGrid from "./_components/SubAccountsGrid";

type Props = {
  params: Promise<{
    agencyId: string;
  }>;
};

const AllSubaccountPage = async (props: Props) => {
  const params = await props.params;
  const user = await getAuthUserDetails();

  if (!user) return null;

  const subAccounts = user.Agency?.SubAccount || [];

  return (
    <PageContainer className="pb-12">
      <PageHeader
        title="Sub Accounts"
        description="Manage client workspaces, jump into their dashboards, or provision new accounts."
        actions={
          <CreateSubAccount
            user={user as any}
            id={params.agencyId}
            className="h-8 px-3 text-xs"
          />
        }
      />
      <SubAccountsGrid subAccounts={subAccounts} />
    </PageContainer>
  );
};

export default AllSubaccountPage;

export const metadata = constructMetadata({
  title: "Subaccounts - Projex",
});
