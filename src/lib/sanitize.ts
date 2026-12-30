/**
 * Lightweight, zero-DOM sanitizer for user-authored rich-text HTML and custom CSS.
 * Safe to run in both Node.js (SSR / HTML export) and browser environments.
 */

const DANGEROUS_PAIRED_TAGS =
  /<\s*(script|style|iframe|object|embed|applet|noscript|template|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const DANGEROUS_SINGLE_TAGS =
  /<\s*\/?\s*(script|style|iframe|object|embed|applet|meta|link|base|form|input|button|textarea|select)\b[^>]*>/gi;

const EVENT_HANDLER_ATTRS =
  /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

const JAVASCRIPT_PROTOCOL_ATTRS =
  /(\s+(?:href|src|xlink:href|formaction|action)\s*=\s*)(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*'|(?:javascript|vbscript):[^\s>]+)/gi;

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return "";
  let out = String(input);
  // Iteratively strip paired dangerous tags to defeat nested obfuscation like <scr<script>ipt>
  let prev = "";
  let guard = 0;
  while (out !== prev && guard < 5) {
    prev = out;
    out = out
      .replace(DANGEROUS_PAIRED_TAGS, "")
      .replace(DANGEROUS_SINGLE_TAGS, "")
      .replace(EVENT_HANDLER_ATTRS, "")
      .replace(JAVASCRIPT_PROTOCOL_ATTRS, '$1"#"');
    guard++;
  }
  return out;
}

export function sanitizeCss(input: string | null | undefined): string {
  if (!input) return "";
  return String(input)
    .replace(/<\s*\/?\s*style[^>]*>/gi, "")
    .replace(/<\s*\/?\s*script[^>]*>/gi, "")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/behavior\s*:\s*[^;}\n]+/gi, "")
    .replace(/-moz-binding\s*:\s*[^;}\n]+/gi, "")
    .replace(/url\s*\(\s*['"]?\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^)]*\)/gi, "none");
}

export function sanitizeUrl(input: string | null | undefined): string {
  if (!input) return "#";
  const trimmed = String(input).trim();
  if (/^(?:javascript|vbscript|data\s*:\s*text\/html)/i.test(trimmed)) {
    return "#";
  }
  return trimmed;
}
