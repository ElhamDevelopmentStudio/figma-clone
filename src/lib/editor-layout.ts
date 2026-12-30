import type React from "react";
import type {
  DeviceTypes,
  EditorElement,
} from "@/providers/editor/editor-provider";

/**
 * Computes Auto Layout CSS properties for a given breakpoint so Edit Mode
 * matches published media queries 1:1. Pure function safe on both server & client.
 */
export function computeAutoLayoutStyles(
  el: EditorElement,
  device: DeviceTypes
): React.CSSProperties {
  const al = el.autoLayout;
  const out: React.CSSProperties = {};

  if (!al?.enabled) {
    const isLegacyRow =
      el.type === "2Col" ||
      el.type === "3Col" ||
      el.styles?.flexDirection === "row";

    if (isLegacyRow && device === "Mobile") {
      out.display = "flex";
      out.flexDirection = "column";
      out.alignItems = "stretch";
      if (!el.styles?.gap) out.gap = "16px";
    } else if (el.type === "3Col" && device === "Tablet") {
      out.display = "flex";
      out.flexWrap = "wrap";
    }

    if (al?.widthMode === "fill") {
      out.width = "100%";
      out.flex = "1 1 0%";
      out.minWidth = 0;
    } else if (al?.widthMode === "hug") {
      out.width = "fit-content";
      out.maxWidth = "100%";
    }

    if (al?.fluidPadding !== false && device !== "Desktop") {
      const factor = device === "Mobile" ? 0.45 : 0.72;
      const scalePx = (v: unknown) => {
        if (typeof v !== "string") return undefined;
        const num = parseFloat(v);
        if (!Number.isFinite(num) || num <= 20) return undefined;
        return `${Math.max(16, Math.round(num * factor))}px`;
      };
      const pt = scalePx(el.styles?.paddingTop);
      const pb = scalePx(el.styles?.paddingBottom);
      const pl = scalePx(el.styles?.paddingLeft);
      const pr = scalePx(el.styles?.paddingRight);
      if (pt) out.paddingTop = pt;
      if (pb) out.paddingBottom = pb;
      if (pl) out.paddingLeft = pl;
      if (pr) out.paddingRight = pr;
    }

    return out;
  }

  const gapPx = `${al.gap ?? 16}px`;

  if (al.mode === "grid") {
    const cols =
      device === "Mobile"
        ? al.columnsMobile ?? 1
        : device === "Tablet"
          ? al.columnsTablet ?? Math.min(2, al.columnsDesktop ?? 2)
          : al.columnsDesktop ?? 3;
    out.display = "grid";
    out.gridTemplateColumns = `repeat(${Math.max(1, cols)}, minmax(0, 1fr))`;
    out.gap = gapPx;
    if (al.alignItems) out.alignItems = al.alignItems;
  } else {
    const isHorizontal = al.mode === "stack-h";
    const shouldStack =
      isHorizontal &&
      ((device === "Mobile" && al.autoStackOnMobile !== false) ||
        (device === "Tablet" && al.autoStackOnTablet === true));

    out.display = "flex";
    out.flexDirection = shouldStack
      ? "column"
      : isHorizontal
        ? "row"
        : "column";
    out.flexWrap = al.wrap && !shouldStack ? "wrap" : "nowrap";
    out.gap = gapPx;
    if (al.alignItems) {
      out.alignItems = shouldStack ? "stretch" : al.alignItems;
    }
    if (al.justifyContent) out.justifyContent = al.justifyContent;
  }

  if (al.widthMode === "fill") {
    out.width = "100%";
    out.flex = "1 1 0%";
    out.minWidth = 0;
  } else if (al.widthMode === "hug") {
    out.width = "fit-content";
    out.maxWidth = "100%";
  }

  if (al.maxWidth && al.maxWidth !== "none") {
    out.maxWidth = al.maxWidth;
    out.marginLeft = "auto";
    out.marginRight = "auto";
    out.width = "100%";
  }

  if (al.fluidPadding !== false && device !== "Desktop") {
    const factor = device === "Mobile" ? 0.45 : 0.72;
    const scalePx = (v: unknown) => {
      if (typeof v !== "string") return undefined;
      const num = parseFloat(v);
      if (!Number.isFinite(num) || num <= 20) return undefined;
      return `${Math.max(16, Math.round(num * factor))}px`;
    };
    const pt = scalePx(el.styles?.paddingTop);
    const pb = scalePx(el.styles?.paddingBottom);
    const pl = scalePx(el.styles?.paddingLeft);
    const pr = scalePx(el.styles?.paddingRight);
    if (pt) out.paddingTop = pt;
    if (pb) out.paddingBottom = pb;
    if (pl) out.paddingLeft = pl;
    if (pr) out.paddingRight = pr;
  }

  return out;
}
