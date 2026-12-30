import type React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";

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

function serializeStyleBlock(styles?: React.CSSProperties): string {
  if (!styles) return "";
  const declarations: string[] = [];

  for (const [key, value] of Object.entries(styles)) {
    if (value === undefined || value === null || value === "") continue;
    const cssKey = camelToKebab(key);
    const cssVal =
      typeof value === "number" && !UNITLESS_PROPS.has(key)
        ? `${value}px`
        : String(value);
    declarations.push(`${cssKey}: ${cssVal};`);
  }

  return declarations.join(" ");
}

function walkTree(
  elements: EditorElement[],
  hoverRules: string[],
  tabletRules: string[],
  mobileRules: string[],
  desktopHiddenRules: string[]
) {
  for (const el of elements) {
    const sel = `[data-el="${el.id}"]`;

    if (el.hoverStyles) {
      const decl = serializeStyleBlock(el.hoverStyles);
      if (decl) hoverRules.push(`${sel}:hover { ${decl} }`);
    }

    if (el.tabletStyles) {
      const decl = serializeStyleBlock(el.tabletStyles);
      if (decl) tabletRules.push(`${sel} { ${decl} }`);
    }

    if (el.mobileStyles) {
      const decl = serializeStyleBlock(el.mobileStyles);
      if (decl) mobileRules.push(`${sel} { ${decl} }`);
    }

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
        hoverRules,
        tabletRules,
        mobileRules,
        desktopHiddenRules
      );
    }
  }
}

/**
 * Compiles hover states and responsive breakpoint overrides into clean scoped CSS.
 * In edit mode (`liveOrPreview = false`), only `:hover` rules are emitted because
 * the canvas directly applies the active device's effective styles inline.
 */
export function compileEditorCss(
  elements: EditorElement[],
  liveOrPreview: boolean
): string {
  const hoverRules: string[] = [];
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  const desktopHiddenRules: string[] = [];

  walkTree(elements, hoverRules, tabletRules, mobileRules, desktopHiddenRules);

  const chunks: string[] = [];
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
