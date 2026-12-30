import AgencyDetails from "@/components/forms/AgencyDetails";
import UserDetails from "@/components/forms/UserDetails";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/db";
import { constructMetadata } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import React from "react";
import AuditAndRbacPanel from "./_components/AuditAndRbacPanel";

type Props = {
  params: Promise<{
    agencyId: string;
  }>;
};

const SettingsPage = async (props: Props) => {
  const params = await props.params;
  const authUser = await currentUser();
  if (!authUser) {
    return null;
  }

  const [userDetails, agencyDetails, notifications] = await Promise.all([
    db.user.findUnique({
      where: { email: authUser.emailAddresses[0].emailAddress },
    }),
    db.agency.findUnique({
      where: {
        id: params.agencyId,
      },
      include: {
        SubAccount: true,
      },
    }),
    db.notification.findMany({
      where: { agencyId: params.agencyId },
      include: { User: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  if (!userDetails || !agencyDetails) {
    return null;
  }

  const subAccounts = agencyDetails.SubAccount;
  const auditLogs = notifications.map((n) => ({
    id: n.id,
    message: n.notification,
    actorName: n.User?.name || "System",
    actorRole: n.User?.role || "SYSTEM",
    createdAt: n.createdAt.toLocaleString(),
  }));

  return (
    <PageContainer className="max-w-4xl pb-12">
      <PageHeader
        title="Settings"
        description="Manage your agency profile, white-label options, and personal account details."
      />
      <Tabs defaultValue="agency" className="w-full space-y-6">
        <TabsList className="h-9 border border-border/60 bg-muted/40 p-1">
          <TabsTrigger value="agency" className="h-7 px-3 text-xs">
            Agency Profile
          </TabsTrigger>
          <TabsTrigger value="account" className="h-7 px-3 text-xs">
            Your Account
          </TabsTrigger>
          <TabsTrigger value="rbac" className="h-7 px-3 text-xs">
            RBAC &amp; Audit Log
          </TabsTrigger>
        </TabsList>
        <TabsContent value="agency" className="mt-0">
          <AgencyDetails data={agencyDetails} />
        </TabsContent>
        <TabsContent value="account" className="mt-0">
          <UserDetails
            type="agency"
            id={params.agencyId}
            subAccounts={subAccounts}
            userData={userDetails}
          />
        </TabsContent>
        <TabsContent value="rbac" className="mt-0">
          <AuditAndRbacPanel auditLogs={auditLogs} />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
};

export default SettingsPage;

export const metadata = constructMetadata({
  title: "Settings - Projex",
});
