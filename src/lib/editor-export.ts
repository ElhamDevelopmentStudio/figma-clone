import type React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";
import { compileEditorCss } from "./editor-css";
import { sanitizeCss, sanitizeHtml, sanitizeUrl } from "./sanitize";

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

function buildAttrs(el: EditorElement, extraStyle = ""): string {
  const baseStyle = inlineStyleString(el.styles);
  const mergedStyle = [extraStyle, baseStyle].filter(Boolean).join("; ");
  const idAttr =
    !Array.isArray(el.content) && (el.content as any)?.anchorId
      ? ` id="${escapeHtml(String((el.content as any).anchorId))}"`
      : "";
  return `data-el="${escapeHtml(el.id)}"${idAttr}${
    mergedStyle ? ` style="${escapeHtml(mergedStyle)}"` : ""
  }`;
}

function renderNodeHtml(el: EditorElement, indent = 4): string {
  if (el.hidden) return "";
  const pad = " ".repeat(indent);
  const attrs = buildAttrs(el);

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
      return `${pad}<div ${attrs}>${
        c.html ? sanitizeHtml(c.html) : escapeHtml(c.innerText || "")
      }</div>`;
    case "link":
      return `${pad}<a ${attrs} href="${escapeHtml(
        sanitizeUrl(c.href || "#")
      )}">${escapeHtml(c.innerText || "Link")}</a>`;
    case "image":
      return `${pad}<img ${attrs} src="${escapeHtml(
        sanitizeUrl(c.src || "")
      )}" alt="${escapeHtml(c.alt || "")}" />`;
    case "video":
      return `${pad}<iframe ${attrs} src="${escapeHtml(
        sanitizeUrl(c.src || "")
      )}" frameborder="0" allowfullscreen></iframe>`;
    case "divider":
      return `${pad}<hr ${attrs} />`;
    case "navbar": {
      const navAttrs = buildAttrs(
        el,
        "display:flex;align-items:center;justify-content:space-between;padding:16px 24px"
      );
      const links = (c.navLinks || [])
        .map(
          (l) =>
            `<a href="${escapeHtml(
              sanitizeUrl(l.href)
            )}" style="color:inherit;text-decoration:none;margin-right:24px;">${escapeHtml(
              l.label
            )}</a>`
        )
        .join("");
      return `${pad}<nav ${navAttrs}><strong>${escapeHtml(
        c.brandName || "Brand"
      )}</strong><div>${links}</div></nav>`;
    }
    case "faq": {
      const qs = (c.items || [])
        .map(
          (i) =>
            `<details style="border-bottom:1px solid #e4e4e7;padding:14px 0;"><summary style="font-weight:600;cursor:pointer;">${escapeHtml(
              i.title
            )}</summary><p style="margin-top:8px;color:#52525b;">${escapeHtml(
              i.body
            )}</p></details>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="max-width:760px;margin:0 auto;padding:0 24px;"><h2>${escapeHtml(
        c.heading || "FAQ"
      )}</h2>${qs}</div></section>`;
    }
    case "stats": {
      const items = (c.items || [])
        .map(
          (i) =>
            `<div style="text-align:center;"><div style="font-size:28px;font-weight:700;color:#10b981;">${escapeHtml(
              i.value || ""
            )}</div><div style="font-weight:600;">${escapeHtml(
              i.title
            )}</div></div>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px;max-width:960px;margin:0 auto;">${items}</div></section>`;
    }
    case "pricing": {
      const tiers = (c.tiers || [])
        .map(
          (t) =>
            `<div style="border:1px solid #e4e4e7;border-radius:12px;padding:24px;"><h3>${escapeHtml(
              t.name
            )}</h3><div style="font-size:32px;font-weight:700;margin:8px 0;">${escapeHtml(
              t.price
            )}</div><p style="color:#52525b;">${escapeHtml(
              t.description || ""
            )}</p><ul>${(t.features || [])
              .map((f) => `<li>${escapeHtml(f)}</li>`)
              .join("")}</ul></div>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="max-width:1040px;margin:0 auto;padding:0 24px;"><h2>${escapeHtml(
        c.heading || "Pricing"
      )}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">${tiers}</div></div></section>`;
    }
    case "testimonials": {
      const cards = (c.items || [])
        .map(
          (i) =>
            `<blockquote style="border:1px solid #e4e4e7;border-radius:12px;padding:20px;margin:0;"><p>"${escapeHtml(
              i.body
            )}"</p><footer style="font-weight:600;margin-top:12px;">${escapeHtml(
              i.title
            )}</footer></blockquote>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="max-width:1040px;margin:0 auto;padding:0 24px;"><h2>${escapeHtml(
        c.heading || "Testimonials"
      )}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;">${cards}</div></div></section>`;
    }
    case "tabs": {
      const tabPanels = (c.items || [])
        .map(
          (i) =>
            `<div style="border:1px solid #e4e4e7;border-radius:8px;padding:16px;margin-bottom:12px;"><h4>${escapeHtml(
              i.title
            )}</h4><p>${escapeHtml(i.body)}</p></div>`
        )
        .join("");
      return `${pad}<section ${attrs}><div style="max-width:860px;margin:0 auto;">${tabPanels}</div></section>`;
    }
    case "countdown":
      return `${pad}<section ${attrs}><div style="text-align:center;padding:24px;"><h3>${escapeHtml(
        c.heading || "Launching Soon"
      )}</h3><p>${escapeHtml(c.targetDate || "")}</p></div></section>`;
    case "contactForm":
      return `${pad}<form ${attrs} style="max-width:480px;margin:0 auto;display:flex;flex-direction:column;gap:12px;"><h3>${escapeHtml(
        c.formTitle || "Contact Us"
      )}</h3><input type="text" name="name" placeholder="Name" required /><input type="email" name="email" placeholder="Email" required /><button type="submit">${escapeHtml(
        c.submitLabel || "Submit"
      )}</button></form>`;
    case "paymentForm":
      return `${pad}<div ${attrs} style="max-width:480px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px;"><h3>Checkout</h3><p>Stripe Embedded Checkout</p></div>`;
    case "icon":
      return `${pad}<span ${attrs}>${escapeHtml(c.iconName || "★")}</span>`;
    case "embed": {
      const embedAttrs = buildAttrs(el, "width:100%;min-height:380px;border:0");
      return `${pad}<iframe ${embedAttrs} src="${escapeHtml(
        sanitizeUrl(c.embedUrl || "")
      )}"></iframe>`;
    }
    default:
      return `${pad}<div ${attrs}><!-- ${escapeHtml(
        el.name || String(el.type)
      )} --></div>`;
  }
}

export function exportPageToHtml({
  elements,
  title,
  description,
  ogImage,
  customCss,
  customHeadScript,
}: {
  elements: EditorElement[];
  title: string;
  description?: string;
  ogImage?: string;
  customCss?: string;
  customHeadScript?: string;
}): string {
  const responsiveCss = compileEditorCss(elements, true);
  const safeCss = sanitizeCss(customCss);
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
  ${ogImage ? `<meta property="og:image" content="${escapeHtml(sanitizeUrl(ogImage))}" />` : ""}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; color: #09090b; }
    img { max-width: 100%; display: block; }
${responsiveCss ? responsiveCss : ""}
${safeCss ? `\n    /* Custom Page CSS */\n${safeCss}` : ""}
  </style>
  ${customHeadScript ? `<script>${customHeadScript}</script>` : ""}
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
