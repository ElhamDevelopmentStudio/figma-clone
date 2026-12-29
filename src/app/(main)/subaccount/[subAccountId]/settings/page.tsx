import SubAccountDetails from "@/components/forms/SubaccountDetails";
import UserDetails from "@/components/forms/UserDetails";
import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/db";
import { constructMetadata } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import React from "react";

type Props = {
  params: Promise<{ subAccountId: string }>;
};

const SubaccountSettingPage = async (props: Props) => {
  const params = await props.params;
  const authUser = await currentUser();
  if (!authUser) return null;

  const userDetails = await db.user.findUnique({
    where: {
      email: authUser.emailAddresses[0].emailAddress,
    },
  });
  if (!userDetails) return null;

  const subAccount = await db.subAccount.findUnique({
    where: { id: params.subAccountId },
  });
  if (!subAccount) return null;

  const agencyDetails = await db.agency.findUnique({
    where: { id: subAccount.agencyId },
    include: { SubAccount: true },
  });

  if (!agencyDetails) return null;
  const subAccounts = agencyDetails.SubAccount;

  return (
    <BlurPage>
      <PageContainer className="max-w-4xl pb-12">
        <PageHeader
          title="Settings"
          description="Manage this sub account's profile, branding, and your user details."
        />
        <Tabs defaultValue="subaccount" className="w-full space-y-6">
          <TabsList className="h-9 border border-border/60 bg-muted/40 p-1">
            <TabsTrigger value="subaccount" className="h-7 px-3 text-xs">
              Subaccount Profile
            </TabsTrigger>
            <TabsTrigger value="account" className="h-7 px-3 text-xs">
              Your Account
            </TabsTrigger>
          </TabsList>
          <TabsContent value="subaccount" className="mt-0">
            <SubAccountDetails
              agencyDetails={agencyDetails}
              details={subAccount}
              userId={userDetails.id}
              userName={userDetails.name}
            />
          </TabsContent>
          <TabsContent value="account" className="mt-0">
            <UserDetails
              type="subaccount"
              id={params.subAccountId}
              subAccounts={subAccounts}
              userData={userDetails}
            />
          </TabsContent>
        </Tabs>
      </PageContainer>
    </BlurPage>
  );
};

export default SubaccountSettingPage;

export const metadata = constructMetadata({
  title: "Settings - Projex",
});
