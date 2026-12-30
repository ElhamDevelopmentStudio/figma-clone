import Unauthorized from "@/components/unauthorized.tsx";
import {
  getAuthUserDetails,
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from "@/lib/queries";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import React from "react";
import InfoBar from "@/components/global/InfoBar";
import Sidebar from "@/components/sidebar";
import {
  AppShellMain,
  SidebarProvider,
} from "@/components/sidebar/SidebarProvider";
import { Role } from "@prisma/client";

type Props = {
  children: React.ReactNode;
  params: Promise<{ subAccountId: string }>;
};

const SubAccountLayout = async (props: Props) => {
  const params = await props.params;

  const {
    children
  } = props;

  const agencyId = await verifyAndAcceptInvitation();
  if (!agencyId) return <Unauthorized />;

  const user = await currentUser();

  if (!user) {
    return redirect("/");
  }

  let notifications: any = [];

  if (!user.privateMetadata.role) {
    return <Unauthorized />;
  } else {
    const allPermissions = await getAuthUserDetails();
    const hasPermission = allPermissions?.Permissions.find(
      (permissions) =>
        permissions.access && permissions.subAccountId === params.subAccountId
    );
    if (!hasPermission) {
      return <Unauthorized />;
    }

    const allNotifications = await getNotificationAndUser(agencyId!);

    if (
      user.privateMetadata.role === "AGENCY_ADMIN" ||
      user.privateMetadata.role === "AGENCY_OWNER"
    ) {
      notifications = allNotifications;
    } else {
      const filteredNoti = allNotifications?.filter(
        (item) => item.subAccountId === params.subAccountId
      );
      if (filteredNoti) notifications = filteredNoti;
    }
  }

  return (
    <SidebarProvider>
      <div className="h-screen overflow-hidden">
        <Sidebar id={params.subAccountId} type="subaccount" />
        <AppShellMain>
          <InfoBar
            notifications={notifications}
            role={user.privateMetadata.role as Role}
            subAccountId={params.subAccountId as string}
          />
          <div className="relative flex-1 overflow-hidden">{children}</div>
        </AppShellMain>
      </div>
    </SidebarProvider>
  );
};

export default SubAccountLayout;
