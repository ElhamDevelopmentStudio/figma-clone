import type React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";
import { compileEditorCss } from "./editor-css";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineStyleString(styles?: React.CSSProperties): string {
  if (!styles) return "";
  return Object.entries(styles)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => {
      const kebab = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      return `${kebab}: ${String(v)}`;
    })
    .join("; ");
}

function renderNodeHtml(el: EditorElement, indent = 4): string {
  if (el.hidden) return "";
  const pad = " ".repeat(indent);
  const styleAttr = inlineStyleString(el.styles);
  const attrs = `data-el="${escapeHtml(el.id)}"${styleAttr ? ` style="${escapeHtml(styleAttr)}"` : ""}`;

  if (Array.isArray(el.content)) {
    const inner = el.content
      .map((child) => renderNodeHtml(child, indent + 2))
      .filter(Boolean)
      .join("\n");
    const tag = el.type === "section" ? "section" : "div";
    return `${pad}<${tag} ${attrs}>\n${inner}\n${pad}</${tag}>`;
  }

  const c = el.content || {};
  switch (el.type) {
    case "text":
      return `${pad}<div ${attrs}>${c.html || escapeHtml(c.innerText || "")}</div>`;
    case "link":
      return `${pad}<a ${attrs} href="${escapeHtml(c.href || "#")}">${escapeHtml(c.innerText || "Link")}</a>`;
    case "image":
      return `${pad}<img ${attrs} src="${escapeHtml(c.src || "")}" alt="${escapeHtml(c.alt || "")}" />`;
    case "video":
      return `${pad}<iframe ${attrs} src="${escapeHtml(c.src || "")}" frameborder="0" allowfullscreen></iframe>`;
    case "divider":
      return `${pad}<hr ${attrs} />`;
    case "navbar": {
      const links = (c.navLinks || [])
        .map(
          (l) =>
            `<a href="${escapeHtml(l.href)}" style="color:inherit;text-decoration:none;margin-right:24px;">${escapeHtml(l.label)}</a>`
        )
        .join("");
      return `${pad}<nav ${attrs} style="display:flex;align-items:center;justify-content:space-between;padding:16px 24px;${escapeHtml(styleAttr)}"><strong>${escapeHtml(c.brandName || "Brand")}</strong><div>${links}</div></nav>`;
    }
    case "faq": {
      const qs = (c.items || [])
        .map(
          (i) =>
            `<details style="border-bottom:1px solid #e4e4e7;padding:14px 0;"><summary style="font-weight:600;cursor:pointer;">${escapeHtml(i.title)}</summary><p style="margin-top:8px;color:#52525b;">${escapeHtml(i.body)}</p></details>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="max-width:760px;margin:0 auto;padding:0 24px;"><h2>${escapeHtml(c.heading || "FAQ")}</h2>${qs}</div></section>`;
    }
    case "stats": {
      const items = (c.items || [])
        .map(
          (i) =>
            `<div style="text-align:center;"><div style="font-size:28px;font-weight:700;color:#10b981;">${escapeHtml(i.value || "")}</div><div style="font-weight:600;">${escapeHtml(i.title)}</div></div>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px;max-width:960px;margin:0 auto;">${items}</div></section>`;
    }
    case "embed":
      return `${pad}<iframe ${attrs} src="${escapeHtml(c.embedUrl || "")}" style="width:100%;min-height:380px;border:0;"></iframe>`;
    default:
      return `${pad}<div ${attrs}><!-- ${escapeHtml(el.name || String(el.type))} --></div>`;
  }
}

export function exportPageToHtml({
  elements,
  title,
  description,
  customCss,
}: {
  elements: EditorElement[];
  title: string;
  description?: string;
  customCss?: string;
}): string {
  const responsiveCss = compileEditorCss(elements, true);
  const bodyHtml = elements
    .map((el) => renderNodeHtml(el, 4))
    .filter(Boolean)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title || "Projex Page")}</title>
  ${description ? `<meta name="description" content="${escapeHtml(description)}" />` : ""}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; color: #09090b; }
    img { max-width: 100%; display: block; }
${responsiveCss ? responsiveCss : ""}
${customCss ? `\n    /* Custom Page CSS */\n${customCss}` : ""}
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
