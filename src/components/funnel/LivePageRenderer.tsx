import React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";
import { compileEditorCss } from "@/lib/editor-css";
import { sanitizeCss, sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";

function RenderLiveNode({ el }: { el: EditorElement }) {
  if (el.hidden) return null;
  const anchorId =
    !Array.isArray(el.content) && (el.content as any)?.anchorId
      ? String((el.content as any).anchorId)
      : undefined;

  if (Array.isArray(el.content)) {
    const Tag = el.type === "section" ? "section" : "div";
    return (
      <Tag id={anchorId} data-el={el.id} style={el.styles}>
        {el.content.map((child) => (
          <RenderLiveNode key={child.id} el={child} />
        ))}
      </Tag>
    );
  }

  const c = el.content || {};
  switch (el.type) {
    case "text":
      return (
        <div
          id={anchorId}
          data-el={el.id}
          style={el.styles}
          className="[&_p]:m-0"
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(c.html || c.innerText || ""),
          }}
        />
      );
    case "link":
      return (
        <a
          id={anchorId}
          data-el={el.id}
          style={el.styles}
          href={sanitizeUrl(c.href || "#")}
        >
          {c.innerText || "Link"}
        </a>
      );
    case "image":
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          id={anchorId}
          data-el={el.id}
          style={el.styles}
          src={sanitizeUrl(c.src || "")}
          alt={c.alt || ""}
        />
      );
    case "video":
      return (
        <iframe
          id={anchorId}
          data-el={el.id}
          style={el.styles}
          src={sanitizeUrl(c.src || "")}
          allowFullScreen
          title={el.name || "Embedded video"}
        />
      );
    case "divider":
      return <hr id={anchorId} data-el={el.id} style={el.styles} />;
    case "navbar":
      return (
        <nav
          id={anchorId}
          data-el={el.id}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            ...el.styles,
          }}
        >
          <strong>{c.brandName || "Brand"}</strong>
          <div style={{ display: "flex", gap: "20px" }}>
            {(c.navLinks || []).map((l, idx) => (
              <a
                key={idx}
                href={sanitizeUrl(l.href)}
                style={{ color: "inherit", textDecoration: "none" }}
              >
                {l.label}
              </a>
            ))}
          </div>
        </nav>
      );
    case "faq":
      return (
        <section id={anchorId} data-el={el.id} style={el.styles}>
          <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px" }}>
            <h2>{c.heading || "FAQ"}</h2>
            {(c.items || []).map((item, idx) => (
              <details
                key={idx}
                style={{ borderBottom: "1px solid #e4e4e7", padding: "14px 0" }}
              >
                <summary style={{ fontWeight: 600, cursor: "pointer" }}>
                  {item.title}
                </summary>
                <p style={{ marginTop: 8 }}>{item.body}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case "stats":
      return (
        <section id={anchorId} data-el={el.id} style={el.styles}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 24,
              maxWidth: 960,
              margin: "0 auto",
            }}
          >
            {(c.items || []).map((item, idx) => (
              <div key={idx} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#10b981" }}>
                  {item.value || ""}
                </div>
                <div style={{ fontWeight: 600 }}>{item.title}</div>
              </div>
            ))}
          </div>
        </section>
      );
    case "pricing":
      return (
        <section id={anchorId} data-el={el.id} style={el.styles}>
          <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 24px" }}>
            <h2>{c.heading || "Pricing"}</h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 20,
              }}
            >
              {(c.tiers || []).map((t, idx) => (
                <div
                  key={idx}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 12,
                    padding: 24,
                  }}
                >
                  <h3>{t.name}</h3>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>
                    {t.monthlyPrice}
                  </div>
                  <p>{t.description}</p>
                  <ul>
                    {(t.features || []).map((f, fIdx) => (
                      <li key={fIdx}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "testimonials":
      return (
        <section id={anchorId} data-el={el.id} style={el.styles}>
          <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 24px" }}>
            <h2>{c.heading || "Testimonials"}</h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 20,
              }}
            >
              {(c.items || []).map((item, idx) => (
                <blockquote
                  key={idx}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 12,
                    padding: 20,
                    margin: 0,
                  }}
                >
                  <p>&ldquo;{item.body}&rdquo;</p>
                  <footer style={{ fontWeight: 600, marginTop: 12 }}>
                    {item.title}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );
    case "embed":
      return (
        <iframe
          id={anchorId}
          data-el={el.id}
          src={sanitizeUrl(c.embedUrl || "")}
          style={{ width: "100%", minHeight: 380, border: 0, ...el.styles }}
          title={el.name || "Embedded content"}
        />
      );
    default:
      return (
        <div id={anchorId} data-el={el.id} style={el.styles}>
          {c.heading || c.innerText || ""}
        </div>
      );
  }
}

export default function LivePageRenderer({
  contentJson,
  customCss,
}: {
  contentJson: string | null | undefined;
  customCss?: string | null;
}) {
  let elements: EditorElement[] = [];
  if (contentJson) {
    try {
      const parsed = JSON.parse(contentJson);
      if (Array.isArray(parsed)) elements = parsed;
    } catch {
      elements = [];
    }
  }

  const compiledCss = compileEditorCss(elements, true);
  const safeCustomCss = sanitizeCss(customCss);

  return (
    <div data-live-renderer="true" className="min-h-screen w-full bg-white text-zinc-950">
      {compiledCss && (
        <style dangerouslySetInnerHTML={{ __html: compiledCss }} />
      )}
      {safeCustomCss && (
        <style dangerouslySetInnerHTML={{ __html: safeCustomCss }} />
      )}
      {elements.map((el) => (
        <RenderLiveNode key={el.id} el={el} />
      ))}
    </div>
  );
}
