"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Globe,
  Heart,
  Menu,
  Rocket,
  Shield,
  Sparkles,
  Star,
  X,
  Zap,
} from "lucide-react";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu, {
  InlineButtonContextMenu,
} from "./ElementContextMenu";

const ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string; size?: number | string }>
> = {
  Sparkles,
  Zap,
  Rocket,
  Shield,
  Star,
  Heart,
  Award,
  Globe,
  Check,
  Clock,
};

export const AVAILABLE_EDITOR_ICONS = Object.keys(ICON_MAP);

function useCanvasViewport() {
  const { state } = useEditor();
  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const device = state.editor.device;
  const isMobileCanvas = isEdit && device === "Mobile";
  const isTabletCanvas = isEdit && device === "Tablet";
  const isDesktopCanvas = !isEdit || device === "Desktop";
  return { isEdit, device, isMobileCanvas, isTabletCanvas, isDesktopCanvas };
}

async function runInlineButtonTrigger(
  e: React.MouseEvent,
  opts: {
    triggerAction?: "link" | "scroll" | "automation";
    href?: string;
    automationId?: string;
    triggerToast?: string;
    label?: string;
    elementId: string;
    funnelPageId: string;
  }
) {
  if (opts.triggerAction === "scroll" && opts.href?.startsWith("#")) {
    e.preventDefault();
    document.querySelector(opts.href)?.scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (opts.triggerAction === "automation" && opts.automationId) {
    e.preventDefault();
    try {
      const res = await fetch(`/api/automations/webhook/${opts.automationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "button.clicked",
          buttonLabel: opts.label || "CTA Button",
          elementId: opts.elementId,
          funnelPageId: opts.funnelPageId,
        }),
      });
      if (!res.ok) throw new Error("Automation failed");
      toast.success(opts.triggerToast || "Action triggered!");
    } catch {
      toast.error("Could not trigger automation");
    }
  }
}

function BlockShell({
  element,
  children,
}: {
  element: EditorElement;
  children: React.ReactNode;
}) {
  const { state, dispatch } = useEditor();
  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;

  return (
    <ElementContextMenu element={element}>
      <div
        data-el={element.id}
        style={effectiveStyles}
        draggable={isEdit && !element.locked}
        onDragStart={(e) => {
          if (!isEdit || element.locked) return;
          e.stopPropagation();
          e.dataTransfer.setData("moveNodeId", element.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={(e) => {
          if (!isEdit) return;
          e.stopPropagation();
          dispatch({
            type: "CHANGE_CLICKED_ELEMENT",
            payload: { elementDetails: element },
          });
        }}
        className={cn(
          "relative w-full min-w-0 max-w-full overflow-hidden transition-all duration-150",
          isEdit && "cursor-pointer hover:ring-1 hover:ring-primary/45",
          isEdit &&
            state.editor.wireframeMode &&
            "outline outline-1 outline-dashed outline-sky-500/40",
          isSelected && "ring-2 ring-primary",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />
        {children}
      </div>
    </ElementContextMenu>
  );
}

// 1. NAVBAR BLOCK
export function NavbarBlock({ element }: { element: EditorElement }) {
  const { state, dispatch } = useEditor();
  const { isEdit, isMobileCanvas, isDesktopCanvas } = useCanvasViewport();
  const [mobileOpen, setMobileOpen] = useState(false);
  const c = !Array.isArray(element.content) ? element.content : {};
  const links = c.navLinks || [];

  return (
    <BlockShell element={element}>
      <nav
        className={cn(
          "mx-auto flex w-full max-w-6xl items-center justify-between",
          isMobileCanvas ? "px-4 py-3" : "px-6 py-4"
        )}
      >
        <span className="truncate text-base font-bold tracking-tight">
          {c.brandName || "Brand"}
        </span>

        <div
          className={cn(
            "items-center gap-7 text-sm opacity-80",
            isEdit ? (isDesktopCanvas ? "flex" : "hidden") : "hidden md:flex"
          )}
        >
          {links.map((l, i) => (
            <a
              key={i}
              href={isEdit ? undefined : l.href}
              onClick={(e) => isEdit && e.preventDefault()}
              className="transition-opacity hover:opacity-100"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {c.ctaLabel && (
            <InlineButtonContextMenu
              badgeLabel={`Navbar · ${c.ctaLabel}`}
              config={{
                label: c.ctaLabel,
                href: c.ctaHref || "#",
                triggerAction: c.ctaTriggerAction,
                automationId: c.ctaAutomationId,
                triggerToast: c.ctaTriggerToast,
              }}
              onSave={(next) => {
                if (Array.isArray(element.content)) return;
                dispatch({
                  type: "UPDATE_ELEMENT",
                  payload: {
                    elementDetails: {
                      ...element,
                      content: {
                        ...element.content,
                        ctaLabel: next.label,
                        ctaHref: next.href,
                        ctaTriggerAction: next.triggerAction,
                        ctaAutomationId: next.automationId,
                        ctaTriggerToast: next.triggerToast,
                      },
                    },
                  },
                });
              }}
            >
              <a
                href={isEdit ? undefined : c.ctaHref || "#"}
                onClick={(e) => {
                  if (isEdit) {
                    e.preventDefault();
                    return;
                  }
                  void runInlineButtonTrigger(e, {
                    triggerAction: c.ctaTriggerAction,
                    href: c.ctaHref,
                    automationId: c.ctaAutomationId,
                    triggerToast: c.ctaTriggerToast,
                    label: c.ctaLabel,
                    elementId: element.id,
                    funnelPageId: state.editor.funnelPageId,
                  });
                }}
                className={cn(
                  "items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400",
                  isEdit
                    ? isMobileCanvas
                      ? "hidden"
                      : "inline-flex"
                    : "hidden sm:inline-flex"
                )}
              >
                {isEdit &&
                  c.ctaTriggerAction === "automation" &&
                  c.ctaAutomationId && <Zap className="h-3 w-3 shrink-0" />}
                {c.ctaLabel}
              </a>
            </InlineButtonContextMenu>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMobileOpen((p) => !p);
            }}
            className={cn(
              "h-8 w-8 items-center justify-center rounded-md border border-current/20",
              isEdit ? (isDesktopCanvas ? "hidden" : "flex") : "flex md:hidden"
            )}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          className={cn(
            "border-t border-white/10 px-4 py-4 space-y-3",
            isEdit ? (isDesktopCanvas ? "hidden" : "block") : "md:hidden"
          )}
        >
          {links.map((l, i) => (
            <a
              key={i}
              href={isEdit ? undefined : l.href}
              onClick={(e) => {
                if (isEdit) e.preventDefault();
                setMobileOpen(false);
              }}
              className="block text-sm opacity-90"
            >
              {l.label}
            </a>
          ))}
          {c.ctaLabel && (
            <a
              href={isEdit ? undefined : c.ctaHref || "#"}
              onClick={(e) => isEdit && e.preventDefault()}
              className="inline-flex rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950"
            >
              {c.ctaLabel}
            </a>
          )}
        </div>
      )}
    </BlockShell>
  );
}

// 2. PRICING TABLE BLOCK (Interactive Monthly/Yearly Toggle)
export function PricingBlock({ element }: { element: EditorElement }) {
  const { state, dispatch } = useEditor();
  const { isEdit, isMobileCanvas, isTabletCanvas, isDesktopCanvas } =
    useCanvasViewport();
  const [yearly, setYearly] = useState(false);
  const c = !Array.isArray(element.content) ? element.content : {};
  const tiers = c.tiers || [];

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto max-w-5xl text-zinc-950",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        <div className="text-center space-y-2">
          <h2
            className={cn(
              "font-bold tracking-tight",
              isMobileCanvas ? "text-2xl" : "text-3xl"
            )}
          >
            {c.heading || "Simple pricing"}
          </h2>
          {c.subheading && (
            <p className="text-sm text-zinc-500">{c.subheading}</p>
          )}

          <div className="pt-3 flex items-center justify-center">
            <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1 text-xs">
              <button
                type="button"
                data-testid="pricing-monthly"
                onClick={(e) => {
                  e.stopPropagation();
                  setYearly(false);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1 font-medium transition-colors",
                  !yearly ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-500"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                data-testid="pricing-yearly"
                onClick={(e) => {
                  e.stopPropagation();
                  setYearly(true);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1 font-medium transition-colors",
                  yearly ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-500"
                )}
              >
                Yearly <span className="text-emerald-600 font-semibold">-20%</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "mt-8 grid gap-5",
            isEdit
              ? isDesktopCanvas
                ? "grid-cols-3"
                : isTabletCanvas
                  ? "grid-cols-2"
                  : "grid-cols-1"
              : "grid-cols-1 md:grid-cols-3"
          )}
        >
          {tiers.map((t, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-6",
                t.featured
                  ? "border-emerald-600 bg-zinc-950 text-white shadow-xl"
                  : "border-zinc-200 bg-white text-zinc-950"
              )}
            >
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight tabular-nums">
                    {yearly ? t.yearlyPrice : t.monthlyPrice}
                  </span>
                  <span
                    className={cn(
                      "text-xs",
                      t.featured ? "text-zinc-400" : "text-zinc-500"
                    )}
                  >
                    / month
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-2 text-xs leading-relaxed",
                    t.featured ? "text-zinc-400" : "text-zinc-500"
                  )}
                >
                  {t.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-current/10 pt-5 text-xs">
                  {t.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <InlineButtonContextMenu
                badgeLabel={`${t.name} · ${t.ctaLabel}`}
                config={{
                  label: t.ctaLabel,
                  href: t.ctaHref || "#",
                  triggerAction: t.ctaTriggerAction,
                  automationId: t.ctaAutomationId,
                  triggerToast: t.ctaTriggerToast,
                }}
                onSave={(next) => {
                  if (Array.isArray(element.content)) return;
                  const nextTiers = tiers.map((tier, ti) =>
                    ti === i
                      ? {
                          ...tier,
                          ctaLabel: next.label,
                          ctaHref: next.href,
                          ctaTriggerAction: next.triggerAction,
                          ctaAutomationId: next.automationId,
                          ctaTriggerToast: next.triggerToast,
                        }
                      : tier
                  );
                  dispatch({
                    type: "UPDATE_ELEMENT",
                    payload: {
                      elementDetails: {
                        ...element,
                        content: {
                          ...element.content,
                          tiers: nextTiers,
                        },
                      },
                    },
                  });
                }}
              >
                <a
                  href={isEdit ? undefined : t.ctaHref || "#"}
                  onClick={(e) => {
                    if (isEdit) {
                      e.preventDefault();
                      return;
                    }
                    void runInlineButtonTrigger(e, {
                      triggerAction: t.ctaTriggerAction,
                      href: t.ctaHref,
                      automationId: t.ctaAutomationId,
                      triggerToast: t.ctaTriggerToast,
                      label: t.ctaLabel,
                      elementId: `${element.id}:tier-${i}`,
                      funnelPageId: state.editor.funnelPageId,
                    });
                  }}
                  className={cn(
                    "mt-6 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors",
                    t.featured
                      ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                      : "bg-zinc-950 text-white hover:bg-zinc-800"
                  )}
                >
                  {isEdit &&
                    t.ctaTriggerAction === "automation" &&
                    t.ctaAutomationId && <Zap className="h-3 w-3 shrink-0" />}
                  {t.ctaLabel}
                </a>
              </InlineButtonContextMenu>
            </div>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}

// 3. FAQ ACCORDION BLOCK
export function FaqBlock({ element }: { element: EditorElement }) {
  const { isMobileCanvas } = useCanvasViewport();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const c = !Array.isArray(element.content) ? element.content : {};
  const items = c.items || [];

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto max-w-3xl text-zinc-950",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        <div className="text-center space-y-1.5">
          <h2
            className={cn(
              "font-bold tracking-tight",
              isMobileCanvas ? "text-2xl" : "text-3xl"
            )}
          >
            {c.heading || "Frequently asked questions"}
          </h2>
          {c.subheading && (
            <p className="text-sm text-zinc-500">{c.subheading}</p>
          )}
        </div>

        <div className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="px-5 py-4">
                <button
                  type="button"
                  data-testid={`faq-item-${idx}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenIdx(isOpen ? null : idx);
                  }}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-zinc-950"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200",
                      isOpen && "rotate-180 text-emerald-600"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2.5 text-sm leading-relaxed text-zinc-600">
                        {item.body}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </BlockShell>
  );
}

// 4. TESTIMONIALS BLOCK
export function TestimonialsBlock({ element }: { element: EditorElement }) {
  const { isEdit, isMobileCanvas, isTabletCanvas, isDesktopCanvas } =
    useCanvasViewport();
  const c = !Array.isArray(element.content) ? element.content : {};
  const items = c.items || [];

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto max-w-5xl text-zinc-950",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        {c.heading && (
          <h2
            className={cn(
              "mb-8 text-center font-bold tracking-tight",
              isMobileCanvas ? "text-2xl" : "text-3xl"
            )}
          >
            {c.heading}
          </h2>
        )}
        <div
          className={cn(
            "grid gap-5",
            isEdit
              ? isDesktopCanvas
                ? "grid-cols-3"
                : isTabletCanvas
                  ? "grid-cols-2"
                  : "grid-cols-1"
              : "grid-cols-1 md:grid-cols-3"
          )}
        >
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex gap-0.5 text-amber-500">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-zinc-700">
                  &ldquo;{item.body}&rdquo;
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-950">
                  {item.title}
                </p>
                {item.meta && (
                  <p className="text-[11px] text-zinc-500">{item.meta}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}

// 5. STATS STRIP BLOCK
export function StatsBlock({ element }: { element: EditorElement }) {
  const { isEdit, isMobileCanvas, isDesktopCanvas } = useCanvasViewport();
  const c = !Array.isArray(element.content) ? element.content : {};
  const items = c.items || [];

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto grid max-w-5xl",
          isMobileCanvas ? "px-4 gap-4" : "px-6 gap-6",
          isEdit
            ? isDesktopCanvas
              ? "grid-cols-4"
              : "grid-cols-2"
            : "grid-cols-2 md:grid-cols-4"
        )}
      >
        {items.map((item, idx) => (
          <div key={idx} className="text-center space-y-1">
            <p
              className={cn(
                "font-mono font-bold tracking-tight text-emerald-400 tabular-nums",
                isMobileCanvas ? "text-2xl" : "text-3xl"
              )}
            >
              {item.value || "0"}
            </p>
            <p className="text-xs font-semibold">{item.title}</p>
            {item.body && <p className="text-[11px] opacity-65">{item.body}</p>}
          </div>
        ))}
      </div>
    </BlockShell>
  );
}

// 6. COUNTDOWN TIMER BLOCK
export function CountdownBlock({ element }: { element: EditorElement }) {
  const { isEdit, isMobileCanvas } = useCanvasViewport();
  const c = !Array.isArray(element.content) ? element.content : {};
  const [remaining, setRemaining] = useState({ d: 2, h: 14, m: 30, s: 0 });

  useEffect(() => {
    const targetMs = c.targetDate
      ? new Date(c.targetDate).getTime()
      : Date.now() + 3 * 86400 * 1000;

    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining({ d, h, m, s });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [c.targetDate]);

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto max-w-2xl text-center space-y-4",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        <div className="space-y-1">
          <h3
            className={cn(
              "font-bold tracking-tight",
              isMobileCanvas ? "text-xl" : "text-2xl"
            )}
          >
            {c.heading || "Limited-time launch offer"}
          </h3>
          {c.subheading && (
            <p className="text-sm opacity-75">{c.subheading}</p>
          )}
        </div>
        <div
          className={cn(
            "grid pt-1",
            isEdit
              ? isMobileCanvas
                ? "grid-cols-2 gap-2.5"
                : "grid-cols-4 gap-3"
              : "grid-cols-2 sm:grid-cols-4 gap-3"
          )}
        >
          {[
            { label: "Days", val: remaining.d },
            { label: "Hours", val: remaining.h },
            { label: "Minutes", val: remaining.m },
            { label: "Seconds", val: remaining.s },
          ].map((u) => (
            <div
              key={u.label}
              className="rounded-xl border border-white/10 bg-white/5 py-3 px-2"
            >
              <p className="font-mono text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
                {String(u.val).padStart(2, "0")}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider opacity-65">
                {u.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}

// 7. INTERACTIVE TABS BLOCK
export function TabsBlock({ element }: { element: EditorElement }) {
  const { isMobileCanvas } = useCanvasViewport();
  const [activeIdx, setActiveIdx] = useState(0);
  const c = !Array.isArray(element.content) ? element.content : {};
  const items = c.items || [];
  const active = items[activeIdx] || items[0];

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto max-w-4xl text-zinc-950 space-y-6",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        {c.heading && (
          <h2
            className={cn(
              "text-center font-bold tracking-tight",
              isMobileCanvas ? "text-2xl" : "text-3xl"
            )}
          >
            {c.heading}
          </h2>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {items.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx(idx);
              }}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                activeIdx === idx
                  ? "bg-zinc-950 text-white shadow-sm"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              )}
            >
              {item.title}
            </button>
          ))}
        </div>
        {active && (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
            <h3 className="text-lg font-semibold text-zinc-950">
              {active.title}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
              {active.body}
            </p>
          </div>
        )}
      </div>
    </BlockShell>
  );
}

// 8. CUSTOM EMBED BLOCK
export function EmbedBlock({ element }: { element: EditorElement }) {
  const { isEdit, isMobileCanvas } = useCanvasViewport();
  const c = !Array.isArray(element.content) ? element.content : {};

  return (
    <BlockShell element={element}>
      <div
        className={cn(
          "mx-auto w-full max-w-4xl",
          isMobileCanvas ? "px-4" : "px-6"
        )}
      >
        {isEdit ? (
          <div className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 text-zinc-600">
            <Code2 className="h-7 w-7 text-emerald-600" />
            <p className="text-sm font-semibold text-zinc-900">
              {c.heading || "Custom Embed"}
            </p>
            <p className="max-w-md truncate font-mono text-[11px] text-zinc-500">
              {c.embedUrl || "Set iframe URL in Inspector"}
            </p>
            <span className="font-mono text-[10px] text-zinc-400">
              Live embed loads in Preview & Published modes
            </span>
          </div>
        ) : (
          <iframe
            src={c.embedUrl || "about:blank"}
            title={c.heading || "Embedded Widget"}
            className="h-full min-h-[380px] w-full rounded-2xl border border-zinc-200 bg-white"
            loading="lazy"
          />
        )}
      </div>
    </BlockShell>
  );
}

// 9. DIVIDER BLOCK
export function DividerBlock({ element }: { element: EditorElement }) {
  return (
    <BlockShell element={element}>
      <hr className="w-full border-t border-current opacity-60" />
    </BlockShell>
  );
}

// 10. ICON BLOCK
export function IconBlock({ element }: { element: EditorElement }) {
  const c = !Array.isArray(element.content) ? element.content : {};
  const Icon = ICON_MAP[c.iconName || "Sparkles"] || Sparkles;
  return (
    <BlockShell element={element}>
      <div className="inline-flex items-center justify-center p-1">
        <Icon size={c.iconSize || 32} />
      </div>
    </BlockShell>
  );
}
