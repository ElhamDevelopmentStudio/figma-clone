import BlurPage from "@/components/global/BlurPage";
import InfoBar from "@/components/global/InfoBar";
import Sidebar from "@/components/sidebar";
import {
  AppShellMain,
  SidebarProvider,
} from "@/components/sidebar/SidebarProvider";
import Unauthorized from "@/components/unauthorized.tsx";
import {
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from "@/lib/queries";
import { currentUser } from "@clerk/nextjs/server";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import React from "react";

type Props = {
  children: React.ReactNode;
  params: Promise<{ agencyId: string }>;
};

const layout = async (props: Props) => {
  const params = await props.params;

  const {
    children
  } = props;

  const agencyId = await verifyAndAcceptInvitation();
  const user = await currentUser();

  if (!user) {
    return redirect("/");
  }

  if (!agencyId) {
    return redirect("/agency");
  }

  if (agencyId !== params.agencyId) {
    return <Unauthorized />;
  }

  if (
    user.privateMetadata.role !== "AGENCY_OWNER" &&
    user.privateMetadata.role !== "AGENCY_ADMIN"
  )
    return <Unauthorized />;

  let allNoti: any = [];
  const notifications = await getNotificationAndUser(agencyId);
  if (notifications) allNoti = notifications;

  return (
    <SidebarProvider>
      <div className="h-screen overflow-hidden">
        <Sidebar id={params.agencyId} type="agency" />
        <AppShellMain>
          <InfoBar
            notifications={allNoti}
            role={user.privateMetadata.role as Role}
          />
          <div className="relative flex-1 overflow-hidden">
            <BlurPage>{children}</BlurPage>
          </div>
        </AppShellMain>
      </div>
    </SidebarProvider>
  );
};

export default layout;
