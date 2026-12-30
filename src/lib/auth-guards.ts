import { currentUser } from "@clerk/nextjs/server";
import { Role } from "@prisma/client";
import { cache } from "react";
import { db } from "./db";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export const getCurrentAuthContext = cache(async () => {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses?.[0]?.emailAddress;
  if (!email) return null;

  const dbUser = await db.user.findUnique({
    where: { email },
    include: {
      Permissions: true,
    },
  });

  return { clerkUser, dbUser, email };
});

export async function requireAuth() {
  const ctx = await getCurrentAuthContext();
  if (!ctx?.clerkUser) {
    throw new AuthError("Unauthorized", 401);
  }
  return ctx;
}

export async function requireDbUser() {
  const ctx = await requireAuth();
  if (!ctx.dbUser) {
    throw new AuthError("User profile not found", 403);
  }
  return { ...ctx, dbUser: ctx.dbUser };
}

export async function requireAgencyAccess(
  agencyId: string,
  allowedRoles: Role[] = ["AGENCY_OWNER", "AGENCY_ADMIN"]
) {
  if (!agencyId) {
    throw new AuthError("Agency ID is required", 400);
  }
  const { clerkUser, dbUser, email } = await requireDbUser();

  if (dbUser.agencyId !== agencyId) {
    throw new AuthError("Forbidden: agency access denied", 403);
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(dbUser.role)) {
    throw new AuthError("Forbidden: insufficient agency role", 403);
  }

  return { clerkUser, dbUser, email, agencyId };
}

export async function requireSubAccountAccess(subAccountId: string) {
  if (!subAccountId) {
    throw new AuthError("SubAccount ID is required", 400);
  }
  const { clerkUser, dbUser, email } = await requireDbUser();

  const subAccount = await db.subAccount.findUnique({
    where: { id: subAccountId },
    select: { id: true, agencyId: true, connectAccountId: true, name: true },
  });

  if (!subAccount) {
    throw new AuthError("SubAccount not found", 404);
  }

  const isAgencyAdmin =
    dbUser.agencyId === subAccount.agencyId &&
    (dbUser.role === "AGENCY_OWNER" || dbUser.role === "AGENCY_ADMIN");

  const hasExplicitPermission = dbUser.Permissions.some(
    (p) => p.subAccountId === subAccountId && p.access
  );

  if (!isAgencyAdmin && !hasExplicitPermission) {
    throw new AuthError("Forbidden: subaccount access denied", 403);
  }

  return { clerkUser, dbUser, email, subAccount };
}

export async function requireFunnelAccess(funnelId: string) {
  const funnel = await db.funnel.findUnique({
    where: { id: funnelId },
    select: { id: true, subAccountId: true, subDomainName: true },
  });
  if (!funnel) {
    throw new AuthError("Funnel not found", 404);
  }
  const ctx = await requireSubAccountAccess(funnel.subAccountId);
  return { ...ctx, funnel };
}

export async function requireFunnelPageAccess(funnelPageId: string) {
  const page = await db.funnelPage.findUnique({
    where: { id: funnelPageId },
    select: {
      id: true,
      funnelId: true,
      Funnel: { select: { subAccountId: true, subDomainName: true } },
    },
  });
  if (!page) {
    throw new AuthError("Funnel page not found", 404);
  }
  const ctx = await requireSubAccountAccess(page.Funnel.subAccountId);
  return { ...ctx, page };
}

export async function requirePipelineAccess(pipelineId: string) {
  const pipeline = await db.pipeline.findUnique({
    where: { id: pipelineId },
    select: { id: true, subAccountId: true },
  });
  if (!pipeline) {
    throw new AuthError("Pipeline not found", 404);
  }
  const ctx = await requireSubAccountAccess(pipeline.subAccountId);
  return { ...ctx, pipeline };
}

export async function requireLaneAccess(laneId: string) {
  const lane = await db.lane.findUnique({
    where: { id: laneId },
    select: { id: true, pipelineId: true, Pipeline: { select: { subAccountId: true } } },
  });
  if (!lane) {
    throw new AuthError("Lane not found", 404);
  }
  const ctx = await requireSubAccountAccess(lane.Pipeline.subAccountId);
  return { ...ctx, lane };
}

export async function requireTicketAccess(ticketId: string) {
  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      laneId: true,
      Lane: { select: { Pipeline: { select: { subAccountId: true } } } },
    },
  });
  if (!ticket) {
    throw new AuthError("Ticket not found", 404);
  }
  const ctx = await requireSubAccountAccess(ticket.Lane.Pipeline.subAccountId);
  return { ...ctx, ticket };
}

export async function requireAutomationAccess(automationId: string) {
  const automation = await db.automation.findUnique({
    where: { id: automationId },
    select: { id: true, subAccountId: true },
  });
  if (!automation) {
    throw new AuthError("Automation not found", 404);
  }
  const ctx = await requireSubAccountAccess(automation.subAccountId);
  return { ...ctx, automation };
}
