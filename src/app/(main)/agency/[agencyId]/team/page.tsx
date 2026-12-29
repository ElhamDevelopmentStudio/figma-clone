import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { db } from "@/lib/db";
import React from "react";
import DataTable from "./DataTable";
import { Plus } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";
import { columns } from "./Columns";
import SendInvitation from "@/components/forms/SendInvitation";
import { constructMetadata } from "@/lib/utils";

type Props = {
  params: Promise<{ agencyId: string }>;
};

const TeamPage = async (props: Props) => {
  const params = await props.params;
  const authUser = await currentUser();
  const teamMembers = await db.user.findMany({
    where: {
      Agency: {
        id: params.agencyId,
      },
    },
    include: {
      Agency: { include: { SubAccount: true } },
      Permissions: { include: { SubAccount: true } },
    },
  });

  if (!authUser) return null;
  const agencyDetails = await db.agency.findUnique({
    where: {
      id: params.agencyId,
    },
    include: {
      SubAccount: true,
    },
  });

  if (!agencyDetails) return null;

  return (
    <PageContainer className="pb-12">
      <PageHeader
        title="Team"
        description="Manage agency members, roles, and sub account access permissions."
      />
      <DataTable
        actionButtonText={
          <>
            <Plus className="h-3.5 w-3.5" />
            Invite Member
          </>
        }
        modalChildren={<SendInvitation agencyId={agencyDetails.id} />}
        filterValue="name"
        columns={columns}
        data={teamMembers}
      />
    </PageContainer>
  );
};

export default TeamPage;

export const metadata = constructMetadata({
  title: "Team - Projex",
});
