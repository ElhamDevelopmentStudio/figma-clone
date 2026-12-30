"use server";

import { db } from "@/lib/db";
import { requireFunnelPageAccess } from "@/lib/auth-guards";
import { revalidatePath } from "next/cache";

export async function updateFunnelPageSettings({
  pageId,
  subAccountId,
  funnelId,
  seoTitle,
  seoDescription,
  ogImage,
  customCss,
  customHeadScript,
}: {
  pageId: string;
  subAccountId: string;
  funnelId: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  customCss?: string;
  customHeadScript?: string;
}) {
  await requireFunnelPageAccess(pageId);
  const updated = await db.funnelPage.update({
    where: { id: pageId },
    data: {
      seoTitle: seoTitle?.trim() || null,
      seoDescription: seoDescription?.trim() || null,
      ogImage: ogImage?.trim() || null,
      customCss: customCss || null,
      customHeadScript: customHeadScript || null,
    },
  });

  revalidatePath(
    `/subaccount/${subAccountId}/funnels/${funnelId}/editor/${pageId}`
  );
  return {
    seoTitle: updated.seoTitle || "",
    seoDescription: updated.seoDescription || "",
    ogImage: updated.ogImage || "",
    customCss: updated.customCss || "",
    customHeadScript: updated.customHeadScript || "",
  };
}

export async function createFunnelPageSnapshot({
  pageId,
  content,
  label,
}: {
  pageId: string;
  content: string;
  label?: string;
}) {
  await requireFunnelPageAccess(pageId);
  const created = await db.funnelPageVersion.create({
    data: {
      funnelPageId: pageId,
      content,
      label: label?.trim() || "Saved snapshot",
    },
  });

  // Keep latest 25 snapshots per page so DB stays lean
  const older = await db.funnelPageVersion.findMany({
    where: { funnelPageId: pageId },
    orderBy: { createdAt: "desc" },
    skip: 25,
    select: { id: true },
  });
  if (older.length > 0) {
    await db.funnelPageVersion.deleteMany({
      where: { id: { in: older.map((o) => o.id) } },
    });
  }

  return {
    id: created.id,
    label: created.label,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function getFunnelPageSnapshots(pageId: string) {
  await requireFunnelPageAccess(pageId);
  const rows = await db.funnelPageVersion.findMany({
    where: { funnelPageId: pageId },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: {
      id: true,
      label: true,
      createdAt: true,
      content: true,
    },
  });

  return rows.map((r) => ({
    id: r.id,
    label: r.label,
    createdAt: r.createdAt.toISOString(),
    content: r.content,
  }));
}

export async function restoreFunnelPageSnapshot({
  pageId,
  snapshotId,
  subAccountId,
  funnelId,
}: {
  pageId: string;
  snapshotId: string;
  subAccountId: string;
  funnelId: string;
}) {
  await requireFunnelPageAccess(pageId);
  const snap = await db.funnelPageVersion.findUnique({
    where: { id: snapshotId },
  });
  if (!snap || snap.funnelPageId !== pageId) {
    throw new Error("Snapshot not found");
  }

  await db.funnelPage.update({
    where: { id: pageId },
    data: { content: snap.content },
  });

  revalidatePath(
    `/subaccount/${subAccountId}/funnels/${funnelId}/editor/${pageId}`
  );
  return { content: snap.content, label: snap.label };
}
