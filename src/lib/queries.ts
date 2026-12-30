"use server";

import { clerkClient, currentUser } from "@clerk/nextjs/server";
import { cache } from "react";
import { db } from "./db";
import { redirect } from "next/navigation";
import {
  Agency,
  Lane,
  Plan,
  Prisma,
  Role,
  SubAccount,
  Tag,
  Ticket,
  User,
} from "@prisma/client";
import { v4 } from "uuid";
import {
  CreateFunnelFormSchema,
  CreateMediaType,
  UpsertFunnelPage,
} from "./types";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  AuthError,
  requireAgencyAccess,
  requireAuth,
  requireDbUser,
  requireFunnelAccess,
  requireFunnelPageAccess,
  requireLaneAccess,
  requirePipelineAccess,
  requireSubAccountAccess,
  requireTicketAccess,
} from "./auth-guards";

export const getAuthUserDetails = cache(async () => {
  const user = await currentUser();
  if (!user) {
    return;
  }
  const userData = await db.user.findUnique({
    where: {
      email: user.emailAddresses[0].emailAddress,
    },
    include: {
      Agency: {
        include: {
          SidebarOption: true,
          SubAccount: {
            include: {
              SidebarOption: true,
            },
          },
        },
      },
      Permissions: true,
    },
  });

  return userData;
});

export const saveActivityLogsNotification = async ({
  agencyId,
  description,
  subAccountId,
}: {
  agencyId?: string;
  description: string;
  subAccountId?: string;
}) => {
  const authUser = await currentUser();
  let userData;
  if (!authUser) {
    const response = await db.user.findFirst({
      where: { Agency: { SubAccount: { some: { id: subAccountId } } } },
    });
    if (response) {
      userData = response;
    }
  } else {
    userData = await db.user.findUnique({
      where: {
        email: authUser?.emailAddresses[0].emailAddress,
      },
    });
  }

  if (!userData) {
    console.log("Could not find a user.");
    return;
  }

  let foundAgencyId = agencyId;
  if (!foundAgencyId) {
    if (!subAccountId) {
      throw new Error(
        "You need to provide at least an agency ID or subaccount ID"
      );
    }

    const response = await db.subAccount.findUnique({
      where: { id: subAccountId },
    });

    if (response) {
      foundAgencyId = response.agencyId;
    }

    if (subAccountId) {
      await db.notification.create({
        data: {
          notification: `${userData.name} | ${description}`,
          User: {
            connect: {
              id: userData.id,
            },
          },
          Agency: {
            connect: {
              id: foundAgencyId,
            },
          },
          SubAccount: {
            connect: {
              id: subAccountId,
            },
          },
        },
      });
    }
  } else {
    await db.notification.create({
      data: {
        notification: `${userData.name} | ${description}`,
        User: { connect: { id: userData.id } },
        Agency: { connect: { id: foundAgencyId } },
      },
    });
  }
};

export const createTeamUser = async (agencyId: string, user: User) => {
  if (user.role === "AGENCY_OWNER") return null;
  const response = await db.user.create({
    data: { ...user },
  });

  return response;
};

export const verifyAndAcceptInvitation = async () => {
  const user = await currentUser();
  if (!user) return redirect("/sign-in");
  const invitationExists = await db.invitation.findUnique({
    where: {
      email: user.emailAddresses[0].emailAddress,
      status: "PENDING",
    },
  });

  if (invitationExists) {
    const userDetails = await createTeamUser(invitationExists.agencyId, {
      email: invitationExists.email,
      agencyId: invitationExists.agencyId,
      avatarUrl: user.imageUrl,
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      role: invitationExists.role,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await saveActivityLogsNotification({
      agencyId: invitationExists?.agencyId,
      description: `Joined`,
      subAccountId: undefined,
    });

    if (userDetails) {
      await (await clerkClient()).users.updateUserMetadata(user.id, {
        privateMetadata: {
          role: userDetails.role || "SUBACCOUNT_USER",
        },
      });

      await db.invitation.delete({
        where: { email: userDetails.email },
      });

      return userDetails.agencyId;
    } else return null;
  } else {
    const agency = await db.user.findUnique({
      where: {
        email: user.emailAddresses[0].emailAddress,
      },
    });
    return agency ? agency.agencyId : null;
  }
};

export const updateAgencyDetails = async (
  agencyId: string,
  agenctDetails: Partial<Agency>
) => {
  await requireAgencyAccess(agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  const response = await db.agency.update({
    where: {
      id: agencyId,
    },
    data: { ...agenctDetails },
  });

  return response;
};

export const deleteAgency = async (agencyId: string) => {
  await requireAgencyAccess(agencyId, ["AGENCY_OWNER"]);
  const response = await db.agency.delete({
    where: {
      id: agencyId,
    },
  });

  return response;
};

export const initUser = async (newUser: Partial<User>) => {
  const user = await currentUser();
  if (!user) return;
  const email = user.emailAddresses[0].emailAddress;

  const existing = await db.user.findUnique({
    where: { email },
  });

  // Prevent privilege escalation: existing users cannot arbitrarily change their role via initUser
  const safeRole: Role =
    existing && existing.agencyId
      ? existing.role
      : newUser.role === "AGENCY_OWNER"
      ? "AGENCY_OWNER"
      : "SUBACCOUNT_USER";

  const { role: _ignoredRole, id: _ignoredId, email: _ignoredEmail, agencyId: _ignoredAgency, ...safeUpdate } = newUser;

  const userData = await db.user.upsert({
    where: {
      email,
    },
    update: {
      ...safeUpdate,
      role: safeRole,
    },
    create: {
      id: user.id,
      avatarUrl: user.imageUrl,
      email,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || email,
      role: safeRole,
    },
  });

  await (await clerkClient()).users.updateUserMetadata(user.id, {
    privateMetadata: { role: userData.role },
  });

  return userData;
};

export const upsertAgency = async (agency: Agency, price?: Plan) => {
  if (!agency.companyEmail) return null;
  const { dbUser, email } = await requireAuth();
  if (dbUser?.agencyId && dbUser.agencyId !== agency.id) {
    throw new AuthError("Forbidden: cannot modify another agency", 403);
  }
  const existingAgency = await db.agency.findUnique({
    where: { id: agency.id },
    select: { id: true },
  });
  if (existingAgency) {
    await requireAgencyAccess(agency.id, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  }
  try {
    const agencyDetails = await db.agency.upsert({
      where: {
        id: agency.id,
      },
      update: agency,
      create: {
        users: { connect: { email } },
        ...agency,
        SidebarOption: {
          create: [
            {
              name: "Dashboard",
              icon: "category",
              link: `/agency/${agency.id}`,
            },
            {
              name: "Launchpad",
              icon: "clipboardIcon",
              link: `/agency/${agency.id}/launchpad`,
            },
            {
              name: "Billing",
              icon: "payment",
              link: `/agency/${agency.id}/billing`,
            },
            {
              name: "Settings",
              icon: "settings",
              link: `/agency/${agency.id}/settings`,
            },
            {
              name: "Sub Accounts",
              icon: "person",
              link: `/agency/${agency.id}/all-subaccounts`,
            },
            {
              name: "Team",
              icon: "shield",
              link: `/agency/${agency.id}/team`,
            },
          ],
        },
      },
    });

    return agencyDetails;
  } catch (error) {
    console.log("[AGENCY_DETAILS_QUERIES]", error);
  }
};

export const getNotificationAndUser = async (agencyId: string, limit = 50) => {
  await requireAgencyAccess(agencyId, [
    "AGENCY_OWNER",
    "AGENCY_ADMIN",
    "SUBACCOUNT_USER",
    "SUBACCOUNT_GUEST",
  ]);
  try {
    const response = await db.notification.findMany({
      where: { agencyId },
      include: { User: true },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
    });
    return response;
  } catch (error) {
    console.log(error);
  }
};

export const upsertSubAccount = async (subAccount: SubAccount) => {
  if (!subAccount.companyEmail) return null;
  await requireAgencyAccess(subAccount.agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  const agencyOwner = await db.user.findFirst({
    where: {
      Agency: {
        id: subAccount.agencyId,
      },
      role: "AGENCY_OWNER",
    },
  });
  if (!agencyOwner) return console.log("🔴Erorr could not create subaccount");
  const permissionId = v4();
  const response = await db.subAccount.upsert({
    where: { id: subAccount.id },
    update: subAccount,
    create: {
      ...subAccount,
      Permissions: {
        create: {
          access: true,
          email: agencyOwner.email,
          id: permissionId,
        },
        connect: {
          subAccountId: subAccount.id,
          id: permissionId,
        },
      },
      Pipeline: {
        create: { name: "Lead Cycle" },
      },
      SidebarOption: {
        create: [
          {
            name: "Launchpad",
            icon: "clipboardIcon",
            link: `/subaccount/${subAccount.id}/launchpad`,
          },
          {
            name: "Settings",
            icon: "settings",
            link: `/subaccount/${subAccount.id}/settings`,
          },
          {
            name: "Funnels",
            icon: "pipelines",
            link: `/subaccount/${subAccount.id}/funnels`,
          },
          {
            name: "Media",
            icon: "database",
            link: `/subaccount/${subAccount.id}/media`,
          },
          {
            name: "Automations",
            icon: "chip",
            link: `/subaccount/${subAccount.id}/automations`,
          },
          {
            name: "Pipelines",
            icon: "flag",
            link: `/subaccount/${subAccount.id}/pipelines`,
          },
          {
            name: "Contacts",
            icon: "person",
            link: `/subaccount/${subAccount.id}/contacts`,
          },
          {
            name: "Dashboard",
            icon: "category",
            link: `/subaccount/${subAccount.id}`,
          },
        ],
      },
    },
  });
  return response;
};

export const getUserPermissions = async (userId: string) => {
  const response = await db.user.findUnique({
    where: { id: userId },
    select: { Permissions: { include: { SubAccount: true } } },
  });

  return response;
};

export const updateUser = async (user: Partial<User>) => {
  const { dbUser } = await requireDbUser();
  if (!user.email) {
    throw new AuthError("User email is required", 400);
  }

  const targetUser = await db.user.findUnique({
    where: { email: user.email },
  });
  if (!targetUser) {
    throw new AuthError("User not found", 404);
  }

  const isSelf = targetUser.email === dbUser.email;
  const isAgencyAdmin =
    dbUser.agencyId &&
    dbUser.agencyId === targetUser.agencyId &&
    (dbUser.role === "AGENCY_OWNER" || dbUser.role === "AGENCY_ADMIN");

  if (!isSelf && !isAgencyAdmin) {
    throw new AuthError("Forbidden: cannot update another user", 403);
  }

  const { role: requestedRole, agencyId: _ignoredAgency, id: _ignoredId, ...safeFields } = user;
  const nextRole =
    requestedRole && isAgencyAdmin ? requestedRole : targetUser.role;

  const response = await db.user.update({
    where: { email: user.email },
    data: { ...safeFields, role: nextRole },
  });

  await (await clerkClient()).users.updateUserMetadata(response.id, {
    privateMetadata: {
      role: response.role,
    },
  });

  return response;
};

export const changeUserPermissions = async (
  permissionId: string | undefined,
  userEmail: string,
  subAccountId: string,
  permissions: boolean
) => {
  const { subAccount } = await requireSubAccountAccess(subAccountId);
  await requireAgencyAccess(subAccount.agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  try {
    const response = await db.permissions.upsert({
      where: {
        id: permissionId || v4(),
      },
      update: { access: permissions },
      create: { access: permissions, email: userEmail, subAccountId },
    });

    return response;
  } catch (error) {
    console.log("[SetLoadingPermission] could not change permissions", error);
  }
};

export const getSubaccountDetails = async (subaccountId: string) => {
  await requireSubAccountAccess(subaccountId);
  const response = await db.subAccount.findUnique({
    where: {
      id: subaccountId,
    },
  });
  return response;
};

export const deletedSubAccount = async (subAccountId: string) => {
  const { subAccount } = await requireSubAccountAccess(subAccountId);
  await requireAgencyAccess(subAccount.agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  const response = await db.subAccount.delete({
    where: { id: subAccountId },
  });

  return response;
};

export const deleteUser = async (userId: string) => {
  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, agencyId: true, role: true },
  });
  if (!target || !target.agencyId) {
    throw new AuthError("User not found", 404);
  }
  await requireAgencyAccess(target.agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  if (target.role === "AGENCY_OWNER") {
    throw new AuthError("Cannot delete agency owner", 403);
  }
  await (await clerkClient()).users.updateUserMetadata(userId, {
    privateMetadata: {
      role: undefined,
    },
  });
  const deletedUser = await db.user.delete({ where: { id: userId } });

  return deletedUser;
};

export const getUser = async (id: string) => {
  const { dbUser } = await requireDbUser();
  const user = await db.user.findUnique({
    where: {
      id: id,
    },
    include: {
      Permissions: {
        include: {
          SubAccount: true,
        },
      },
      Agency: {
        include: {
          SubAccount: true,
        },
      },
    },
  });
  if (user && user.id !== dbUser.id && user.agencyId !== dbUser.agencyId) {
    throw new AuthError("Forbidden: cannot access user outside your agency", 403);
  }

  return user;
};

export const sendInvitation = async (
  role: Role,
  email: string,
  agencyId: string
) => {
  await requireAgencyAccess(agencyId, ["AGENCY_OWNER", "AGENCY_ADMIN"]);
  const resposne = await db.invitation.create({
    data: { email, agencyId, role },
  });

  try {
    const invitation = await (await clerkClient()).invitations.createInvitation({
      emailAddress: email,
      redirectUrl: process.env.NEXT_PUBLIC_URL,
      publicMetadata: {
        throughInvitation: true,
        role,
      },
    });
  } catch (error) {
    console.log(error);
    throw error;
  }

  return resposne;
};

export const getMedia = async (subaccountId: string) => {
  await requireSubAccountAccess(subaccountId);
  const mediafiles = await db.subAccount.findUnique({
    where: {
      id: subaccountId,
    },
    include: { Media: { orderBy: { createdAt: "desc" } } },
  });
  return mediafiles;
};

export const createMedia = async (
  subaccountId: string,
  mediaFile: CreateMediaType
) => {
  await requireSubAccountAccess(subaccountId);
  const response = await db.media.create({
    data: {
      link: mediaFile.link,
      name: mediaFile.name,
      subAccountId: subaccountId,
    },
  });

  return response;
};

export const deleteMedia = async (mediaId: string) => {
  const existing = await db.media.findUnique({
    where: { id: mediaId },
    select: { id: true, subAccountId: true, link: true },
  });
  if (!existing) throw new AuthError("Media not found", 404);
  await requireSubAccountAccess(existing.subAccountId);

  // Also clean up remote file from UploadThing when applicable
  const utMatch = existing.link.match(/\/f\/([^/?#]+)/);
  if (utMatch?.[1]) {
    try {
      const { UTApi } = await import("uploadthing/server");
      const utapi = new UTApi();
      await utapi.deleteFiles(utMatch[1]);
    } catch (err) {
      console.warn("UploadThing remote cleanup skipped:", err);
    }
  }

  const response = await db.media.delete({
    where: {
      id: mediaId,
    },
  });
  return response;
};

export const getPipelineDetails = async (pipelineId: string) => {
  await requirePipelineAccess(pipelineId);
  const response = await db.pipeline.findUnique({
    where: {
      id: pipelineId,
    },
  });
  return response;
};

export const getLanesWithTicketAndTags = async (pipelineId: string) => {
  await requirePipelineAccess(pipelineId);
  const response = await db.lane.findMany({
    where: {
      pipelineId,
    },
    orderBy: { order: "asc" },
    include: {
      Tickets: {
        orderBy: {
          order: "asc",
        },
        include: {
          Tags: true,
          Assigned: true,
          Customer: true,
        },
      },
    },
  });
  return response;
};

export const upsertFunnel = async (
  subaccountId: string,
  funnel: z.infer<typeof CreateFunnelFormSchema> & { liveProducts: string },
  funnelId: string
) => {
  await requireSubAccountAccess(subaccountId);
  const response = await db.funnel.upsert({
    where: { id: funnelId },
    update: funnel,
    create: {
      ...funnel,
      id: funnelId || v4(),
      subAccountId: subaccountId,
    },
  });

  return response;
};

export const upsertPipeline = async (
  pipeline: Prisma.PipelineUncheckedCreateWithoutLaneInput
) => {
  await requireSubAccountAccess(pipeline.subAccountId);
  const response = await db.pipeline.upsert({
    where: { id: pipeline.id || v4() },
    update: pipeline,
    create: pipeline,
  });

  return response;
};

export const deletePipeline = async (pipelineId: string) => {
  await requirePipelineAccess(pipelineId);
  const response = await db.pipeline.delete({
    where: { id: pipelineId },
  });
  return response;
};

export const updateLanesOrder = async (lanes: Lane[]) => {
  if (lanes.length > 0) {
    await requirePipelineAccess(lanes[0].pipelineId);
  }
  const updateTrans = lanes.map((lane) =>
    db.lane.update({
      where: {
        id: lane.id,
      },
      data: {
        order: lane.order,
      },
    })
  );

  await db.$transaction(updateTrans);
};

export const updateTicketsOrder = async (tickets: Ticket[]) => {
  if (tickets.length > 0) {
    await requireLaneAccess(tickets[0].laneId);
  }
  const updateTrans = tickets.map((ticket) =>
    db.ticket.update({
      where: {
        id: ticket.id,
      },
      data: {
        order: ticket.order,
        laneId: ticket.laneId,
      },
    })
  );

  await db.$transaction(updateTrans);
};

export const upsertLane = async (lane: Prisma.LaneUncheckedCreateInput) => {
  await requirePipelineAccess(lane.pipelineId);
  let order: number;

  if (!lane.order) {
    order = await db.lane.count({
      where: {
        pipelineId: lane.pipelineId,
      },
    });
  } else {
    order = lane.order;
  }

  const response = await db.lane.upsert({
    where: { id: lane.id || v4() },
    update: lane,
    create: { ...lane, order },
  });

  return response;
};

export const deleteLane = async (laneId: string) => {
  await requireLaneAccess(laneId);
  const resposne = await db.lane.delete({ where: { id: laneId } });
  return resposne;
};

export const getTicketsWithTags = async (pipelineId: string) => {
  const response = await db.ticket.findMany({
    where: {
      Lane: {
        pipelineId,
      },
    },
    include: { Tags: true, Assigned: true, Customer: true },
  });
  return response;
};

export const _getTicketsWithAllRelations = async (laneId: string) => {
  const response = await db.ticket.findMany({
    where: { laneId: laneId },
    include: {
      Assigned: true,
      Customer: true,
      Lane: true,
      Tags: true,
    },
  });
  return response;
};

export const getSubAccountTeamMembers = async (subaccountId: string) => {
  const subaccountUsersWithAccess = await db.user.findMany({
    where: {
      Agency: {
        SubAccount: {
          some: {
            id: subaccountId,
          },
        },
      },
      role: "SUBACCOUNT_USER",
      Permissions: {
        some: {
          subAccountId: subaccountId,
          access: true,
        },
      },
    },
  });
  return subaccountUsersWithAccess;
};

export const searchContacts = async (
  searchTerms: string,
  subAccountId?: string
) => {
  if (subAccountId) {
    await requireSubAccountAccess(subAccountId);
    return db.contact.findMany({
      where: {
        subAccountId,
        name: {
          contains: searchTerms,
          mode: "insensitive",
        },
      },
      take: 50,
    });
  }

  const { dbUser } = await requireDbUser();
  const allowedSubAccountIds = dbUser.Permissions.filter((p) => p.access).map(
    (p) => p.subAccountId
  );

  const response = await db.contact.findMany({
    where: {
      subAccountId: { in: allowedSubAccountIds },
      name: {
        contains: searchTerms,
        mode: "insensitive",
      },
    },
    take: 50,
  });
  return response;
};

export const upsertTicket = async (
  ticket: Prisma.TicketUncheckedCreateInput,
  tags: Tag[]
) => {
  await requireLaneAccess(ticket.laneId);
  let order: number;
  if (!ticket.order) {
    order = await db.ticket.count({
      where: { laneId: ticket.laneId },
    });
  } else {
    order = ticket.order;
  }

  const response = await db.ticket.upsert({
    where: {
      id: ticket.id || v4(),
    },
    update: { ...ticket, Tags: { set: tags } },
    create: { ...ticket, Tags: { connect: tags }, order },
    include: {
      Assigned: true,
      Customer: true,
      Tags: true,
      Lane: true,
    },
  });

  return response;
};

export const deleteTicket = async (ticketId: string) => {
  await requireTicketAccess(ticketId);
  const response = await db.ticket.delete({
    where: {
      id: ticketId,
    },
  });

  return response;
};

export const upsertTag = async (
  subaccountId: string,
  tag: Prisma.TagUncheckedCreateInput
) => {
  await requireSubAccountAccess(subaccountId);
  const response = await db.tag.upsert({
    where: { id: tag.id || v4(), subAccountId: subaccountId },
    update: tag,
    create: { ...tag, subAccountId: subaccountId },
  });

  return response;
};

export const getTagsForSubaccount = async (subaccountId: string) => {
  await requireSubAccountAccess(subaccountId);
  const response = await db.subAccount.findUnique({
    where: { id: subaccountId },
    select: { Tags: true },
  });
  return response;
};

export const deleteTag = async (tagId: string) => {
  const tag = await db.tag.findUnique({
    where: { id: tagId },
    select: { subAccountId: true },
  });
  if (!tag) throw new AuthError("Tag not found", 404);
  await requireSubAccountAccess(tag.subAccountId);
  const response = await db.tag.delete({ where: { id: tagId } });
  return response;
};

export const upsertContact = async (
  contact: Prisma.ContactUncheckedCreateInput
) => {
  // Note: public funnel contact forms may create contacts; updates require auth
  if (contact.id) {
    await requireSubAccountAccess(contact.subAccountId);
  }
  const response = await db.contact.upsert({
    where: { id: contact.id || v4() },
    update: contact,
    create: contact,
  });
  return response;
};

export const deleteContact = async (contactId: string) => {
  const existing = await db.contact.findUnique({
    where: { id: contactId },
    select: { id: true, subAccountId: true },
  });
  if (!existing) throw new AuthError("Contact not found", 404);
  await requireSubAccountAccess(existing.subAccountId);
  return db.contact.delete({ where: { id: contactId } });
};

export const getFunnels = async (subacountId: string) => {
  await requireSubAccountAccess(subacountId);
  const funnels = await db.funnel.findMany({
    where: { subAccountId: subacountId },
    include: {
      FunnelPages: {
        select: {
          id: true,
          name: true,
          pathName: true,
          order: true,
          visits: true,
          updatedAt: true,
          createdAt: true,
          previewImage: true,
          funnelId: true,
        },
        orderBy: { order: "asc" },
      },
    },
  });

  return funnels;
};

export const getFunnel = async (funnelId: string) => {
  await requireFunnelAccess(funnelId);
  const response = await db.funnel.findUnique({
    where: {
      id: funnelId,
    },
    include: {
      FunnelPages: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });

  return response;
};

export const updateFunnelProducts = async (
  products: string,
  funnelId: string
) => {
  await requireFunnelAccess(funnelId);
  const data = await db.funnel.update({
    where: { id: funnelId },
    data: { liveProducts: products },
  });
  return data;
};

export const upsertFunnelPage = async (
  subaccountId: string,
  funnelPage: UpsertFunnelPage,
  funnelId: string
) => {
  if (!subaccountId || !funnelId) return;
  await requireSubAccountAccess(subaccountId);
  const response = await db.funnelPage.upsert({
    where: { id: funnelPage.id || "" },
    update: { ...funnelPage },
    create: {
      ...funnelPage,
      content: funnelPage.content
        ? funnelPage.content
        : JSON.stringify([
            {
              content: [],
              id: "__body",
              name: "Body",
              styles: { backgroundColor: "white" },
              type: "__body",
            },
          ]),
      funnelId,
    },
  });

  revalidatePath(`/subaccount/${subaccountId}/funnels/${funnelId}`, "page");
  return response;
};

export const deleteFunnelePage = async (funnelPageId: string) => {
  await requireFunnelPageAccess(funnelPageId);
  const response = await db.funnelPage.delete({ where: { id: funnelPageId } });

  return response;
};


export const getFunnelPageDetails = async (funnelPageId: string) => {
  const response = await db.funnelPage.findUnique({
    where: {
      id: funnelPageId,
    },
  });

  return response;
};

export const getDomainContent = async (subDomainName: string) => {
  const response = await db.funnel.findUnique({
    where: {
      subDomainName,
    },
    include: { FunnelPages: true },
  });
  return response;
};

export const getPipelines = async (subaccountId: string) => {
  const response = await db.pipeline.findMany({
    where: { subAccountId: subaccountId },
    include: {
      Lane: {
        include: { Tickets: true },
      },
    },
  });
  return response;
};

export const getActiveProductsWithPrice = async (agencyId: string) => {
  const response = await db.subscription.findUnique({
    where: { agencyId: agencyId, active: true },
    include: {},
  });

  return response;
};