"use server";

import { db } from "@/lib/db";
import { requireFunnelAccess } from "@/lib/auth-guards";

export type FunnelDesignTokens = {
  primaryColor: string;
  surfaceColor: string;
  fontFamily: string;
  borderRadius: string;
};

export type SavedSymbol = {
  id: string;
  name: string;
  elementJson: string;
};

const DEFAULT_TOKENS: FunnelDesignTokens = {
  primaryColor: "#10b981",
  surfaceColor: "#ffffff",
  fontFamily: "system-ui, sans-serif",
  borderRadius: "12px",
};

export async function getFunnelSymbolsAndTokens(funnelId: string): Promise<{
  tokens: FunnelDesignTokens;
  symbols: SavedSymbol[];
}> {
  await requireFunnelAccess(funnelId);
  const rows = await db.className.findMany({
    where: { funnelId },
    orderBy: { createdAt: "desc" },
  });

  const tokenRow = rows.find((r) => r.name === "__design_tokens__");
  let tokens = DEFAULT_TOKENS;
  if (tokenRow?.customData) {
    try {
      tokens = { ...DEFAULT_TOKENS, ...JSON.parse(tokenRow.customData) };
    } catch {
      tokens = DEFAULT_TOKENS;
    }
  }

  const symbols: SavedSymbol[] = rows
    .filter((r) => r.name.startsWith("symbol:"))
    .map((r) => ({
      id: r.id,
      name: r.name.replace(/^symbol:/, ""),
      elementJson: r.customData || "{}",
    }));

  return { tokens, symbols };
}

export async function saveFunnelDesignTokens(
  funnelId: string,
  tokens: FunnelDesignTokens
) {
  await requireFunnelAccess(funnelId);
  const existing = await db.className.findFirst({
    where: { funnelId, name: "__design_tokens__" },
  });

  if (existing) {
    await db.className.update({
      where: { id: existing.id },
      data: {
        color: tokens.primaryColor,
        customData: JSON.stringify(tokens),
      },
    });
  } else {
    await db.className.create({
      data: {
        funnelId,
        name: "__design_tokens__",
        color: tokens.primaryColor,
        customData: JSON.stringify(tokens),
      },
    });
  }
  return tokens;
}

export async function saveFunnelSymbol(
  funnelId: string,
  name: string,
  elementJson: string
) {
  await requireFunnelAccess(funnelId);
  const created = await db.className.create({
    data: {
      funnelId,
      name: `symbol:${name.trim() || "Untitled Symbol"}`,
      color: "#10b981",
      customData: elementJson,
    },
  });
  return {
    id: created.id,
    name: created.name.replace(/^symbol:/, ""),
    elementJson: created.customData || "{}",
  };
}
