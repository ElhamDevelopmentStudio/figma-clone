import type React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";
import { computeAutoLayoutStyles } from "./editor-layout";

const UNITLESS_PROPS = new Set([
  "opacity",
  "zIndex",
  "fontWeight",
  "lineHeight",
  "flex",
  "flexGrow",
  "flexShrink",
  "order",
  "aspectRatio",
]);

function camelToKebab(prop: string): string {
  return prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function serializeStyleBlock(
  styles?: React.CSSProperties,
  important = false
): string {
  if (!styles) return "";
  const declarations: string[] = [];

  for (const [key, value] of Object.entries(styles)) {
    if (value === undefined || value === null || value === "") continue;
    const cssKey = camelToKebab(key);
    const cssVal =
      typeof value === "number" && !UNITLESS_PROPS.has(key)
        ? `${value}px`
        : String(value);
    declarations.push(`${cssKey}: ${cssVal}${important ? " !important" : ""};`);
  }

  return declarations.join(" ");
}

function walkTree(
  elements: EditorElement[],
  baseRules: string[],
  hoverRules: string[],
  tabletRules: string[],
  mobileRules: string[],
  desktopHiddenRules: string[]
) {
  for (const el of elements) {
    const sel = `[data-el="${el.id}"]`;

    // Base Desktop Auto Layout rules
    const desktopAL = computeAutoLayoutStyles(el, "Desktop");
    const desktopALDecl = serializeStyleBlock(desktopAL);
    if (desktopALDecl) baseRules.push(`${sel} { ${desktopALDecl} }`);

    // Tablet Auto Layout + explicit tablet overrides
    const tabletAL = computeAutoLayoutStyles(el, "Tablet");
    const mergedTablet: React.CSSProperties = {
      ...tabletAL,
      ...(el.tabletStyles || {}),
    };
    const tabletDecl = serializeStyleBlock(mergedTablet, true);
    if (tabletDecl) tabletRules.push(`${sel} { ${tabletDecl} }`);

    // Mobile Auto Layout + fluid headline scaling + explicit mobile overrides
    const mobileAL = computeAutoLayoutStyles(el, "Mobile");
    const fluidTextPatch: React.CSSProperties = {};
    if (el.type === "text" && !el.mobileStyles?.fontSize) {
      const rawFs = el.styles?.fontSize;
      if (typeof rawFs === "string" && rawFs.endsWith("px")) {
        const px = parseFloat(rawFs);
        if (Number.isFinite(px) && px >= 34) {
          fluidTextPatch.fontSize = `${Math.max(26, Math.round(px * 0.68))}px`;
        }
      }
    }
    const mergedMobile: React.CSSProperties = {
      ...mobileAL,
      ...fluidTextPatch,
      ...(el.mobileStyles || {}),
    };
    const mobileDecl = serializeStyleBlock(mergedMobile, true);
    if (mobileDecl) mobileRules.push(`${sel} { ${mobileDecl} }`);

    // Hover state
    if (el.hoverStyles) {
      const decl = serializeStyleBlock(el.hoverStyles, true);
      if (decl) hoverRules.push(`${sel}:hover { ${decl} }`);
    }

    // Per-device visibility
    if (Array.isArray(el.hiddenOn) && el.hiddenOn.length > 0) {
      if (el.hiddenOn.includes("Desktop")) {
        desktopHiddenRules.push(
          `@media (min-width: 1025px) { ${sel} { display: none !important; } }`
        );
      }
      if (el.hiddenOn.includes("Tablet")) {
        tabletRules.push(`${sel} { display: none !important; }`);
      }
      if (el.hiddenOn.includes("Mobile")) {
        mobileRules.push(`${sel} { display: none !important; }`);
      }
    }

    if (Array.isArray(el.content)) {
      walkTree(
        el.content,
        baseRules,
        hoverRules,
        tabletRules,
        mobileRules,
        desktopHiddenRules
      );
    }
  }
}

/**
 * Compiles Auto Layout, hover states, fluid typography/padding, and responsive
 * breakpoint overrides into clean scoped CSS for live & published pages.
 */
export function compileEditorCss(
  elements: EditorElement[],
  liveOrPreview: boolean
): string {
  const baseRules: string[] = [];
  const hoverRules: string[] = [];
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  const desktopHiddenRules: string[] = [];

  walkTree(
    elements,
    baseRules,
    hoverRules,
    tabletRules,
    mobileRules,
    desktopHiddenRules
  );

  const chunks: string[] = [];

  if (liveOrPreview) {
    // Global zero-overflow responsive foundation
    chunks.push(
      `[data-el] { box-sizing: border-box; max-width: 100%; }\n[data-el] img { max-width: 100%; }`
    );
    if (baseRules.length) chunks.push(baseRules.join("\n"));
  }

  if (hoverRules.length) chunks.push(hoverRules.join("\n"));

  if (liveOrPreview) {
    if (desktopHiddenRules.length) chunks.push(desktopHiddenRules.join("\n"));
    if (tabletRules.length) {
      chunks.push(`@media (max-width: 1024px) {\n${tabletRules.join("\n")}\n}`);
    }
    if (mobileRules.length) {
      chunks.push(`@media (max-width: 640px) {\n${mobileRules.join("\n")}\n}`);
    }
  }

  return chunks.join("\n");
}
