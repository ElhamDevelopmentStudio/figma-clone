"use client";

import React, { useState } from "react";
import { HexAlphaColorPicker } from "react-colorful";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  Grid2x2,
  Laptop,
  Paintbrush,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AnimationPreset,
  AutoLayoutConfig,
  DeviceTypes,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { AVAILABLE_EDITOR_ICONS } from "./funnel-editor/funnel-editor-components/InteractiveBlocks";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const SWATCHES = [
  "#09090b",
  "#18181b",
  "#27272a",
  "#71717a",
  "#f4f4f5",
  "#ffffff",
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
];

const RADIUS_PRESETS = [
  { label: "Sharp", val: "0px" },
  { label: "Soft", val: "12px" },
  { label: "Pill", val: "999px" },
];

const SHADOW_PRESETS = [
  { label: "None", val: "none" },
  { label: "Subtle", val: "0 2px 8px rgba(0,0,0,0.08)" },
  { label: "Card", val: "0 12px 30px -10px rgba(0,0,0,0.22)" },
  { label: "Float", val: "0 24px 60px -15px rgba(0,0,0,0.38)" },
  { label: "Glow", val: "0 0 28px rgba(16,185,129,0.35)" },
];

function parseOpacityPercent(val: React.CSSProperties["opacity"]): number {
  if (val === undefined || val === null || val === "") return 100;
  if (typeof val === "string" && val.trim().endsWith("%")) {
    const n = parseFloat(val);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 100;
  }
  const n = Number(val);
  if (!Number.isFinite(n)) return 100;
  return n <= 1
    ? Math.round(n * 100)
    : Math.min(100, Math.max(0, Math.round(n)));
}

function ColorPickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: string;
  onChange: (hex: string) => void;
}) {
  const safeHex = value && value.startsWith("#") ? value : "#10b981";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[11px] text-muted-foreground">{label}</label>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-card px-2 py-0.5 font-mono text-[10px] text-foreground hover:border-primary/50"
            >
              <span
                className="h-3 w-3 rounded-sm border border-border/80"
                style={{ backgroundColor: value || "transparent" }}
              />
              <span>{value || "Auto"}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="left"
            align="start"
            className="w-56 space-y-3 border-border/80 bg-card p-3"
          >
            <HexAlphaColorPicker
              color={safeHex}
              onChange={onChange}
              style={{ width: "100%", height: "140px" }}
            />
            <Input
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder="#10b981"
              className="h-7 font-mono text-xs"
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SWATCHES.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            style={{ backgroundColor: hex }}
            className={cn(
              "h-5 w-5 rounded-full border border-border/80 transition-transform hover:scale-110",
              value === hex &&
                "ring-2 ring-primary ring-offset-1 ring-offset-background"
            )}
          />
        ))}
      </div>
    </div>
  );
}

type PageOption = {
  id: string;
  name: string;
  pathName: string;
  order: number;
};

export default function StudioInspector({
  funnelPages = [],
  className,
}: {
  funnelPages?: PageOption[];
  className?: string;
}) {
  const { state, dispatch } = useEditor();
  const [styleState, setStyleState] = useState<"normal" | "hover">("normal");
  const [gradStart, setGradStart] = useState("#09090b");
  const [gradEnd, setGradEnd] = useState("#10b981");
  const [gradAngle, setGradAngle] = useState(135);

  const el = state.editor.selectedElement;
  if (state.editor.previewMode) return null;

  const hasSelection = Boolean(el?.id && el.type !== null);
  const isBody = el?.type === "__body";
  const device = state.editor.device;

  // Resolve styles currently being edited (Hover OR active Breakpoint)
  const activeStyles: React.CSSProperties = hasSelection
    ? styleState === "hover"
      ? el.hoverStyles || {}
      : getEffectiveStyles(el, device)
    : {};

  const updateStyle = (patch: React.CSSProperties) => {
    if (!hasSelection) return;

    if (styleState === "hover") {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: {
          elementDetails: {
            ...el,
            hoverStyles: { ...(el.hoverStyles || {}), ...patch },
          },
        },
      });
      return;
    }

    if (device === "Mobile") {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: {
          elementDetails: {
            ...el,
            mobileStyles: { ...(el.mobileStyles || {}), ...patch },
          },
        },
      });
      return;
    }

    if (device === "Tablet") {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: {
          elementDetails: {
            ...el,
            tabletStyles: { ...(el.tabletStyles || {}), ...patch },
          },
        },
      });
      return;
    }

    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          styles: { ...el.styles, ...patch },
        },
      },
    });
  };

  const updateContent = (patch: Record<string, any>) => {
    if (!hasSelection || Array.isArray(el.content)) return;
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          content: { ...el.content, ...patch },
        },
      },
    });
  };

  const updateAnimation = (
    patch: Partial<{ preset: AnimationPreset; duration: number; delay: number }>
  ) => {
    if (!hasSelection) return;
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          animation: {
            preset: el.animation?.preset || "none",
            duration: el.animation?.duration ?? 0.5,
            delay: el.animation?.delay ?? 0,
            ...patch,
          },
        },
      },
    });
  };

  const updateAutoLayout = (patch: Partial<AutoLayoutConfig>) => {
    if (!hasSelection) return;
    const current: AutoLayoutConfig = el.autoLayout || {
      enabled: false,
      mode: "stack-v",
      gap: 16,
      columnsDesktop: 3,
      columnsTablet: 2,
      columnsMobile: 1,
      alignItems: "stretch",
      justifyContent: "flex-start",
      widthMode: "fill",
      autoStackOnMobile: true,
      fluidPadding: true,
    };
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          autoLayout: {
            ...current,
            ...patch,
          },
        },
      },
    });
  };

  const isContainerEl = Boolean(
    hasSelection && Array.isArray(el.content)
  );

  const toggleDeviceVisibility = (targetDevice: DeviceTypes) => {
    if (!hasSelection) return;
    const current = el.hiddenOn || [];
    const next = current.includes(targetDevice)
      ? current.filter((d) => d !== targetDevice)
      : [...current, targetDevice];
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: { elementDetails: { ...el, hiddenOn: next } },
    });
  };

  return (
    <aside
      className={cn(
        "hidden xl:flex w-[296px] shrink-0 flex-col border-l border-border/80 bg-background select-none",
        className
      )}
    >
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/70 px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
          <span className="truncate text-xs font-semibold text-foreground">
            {hasSelection ? el.name || el.type : "Inspector"}
          </span>
        </div>

        {hasSelection && !isBody && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              title="Copy styles (⌘⌥C)"
              onClick={() => {
                dispatch({
                  type: "COPY_STYLES",
                  payload: { styles: getEffectiveStyles(el, device) },
                });
                toast.success("Copied styles");
              }}
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Paintbrush className="h-3 w-3" />
            </button>
            <button
              type="button"
              disabled={!state.editor.clipboardStyles}
              title="Paste styles (⌘⌥V)"
              onClick={() => {
                dispatch({
                  type: "PASTE_STYLES",
                  payload: { elementId: el.id },
                });
                toast.success("Pasted styles");
              }}
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
            >
              <ClipboardPaste className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Move up"
              onClick={() =>
                dispatch({
                  type: "MOVE_ELEMENT",
                  payload: { elementId: el.id, direction: "up" },
                })
              }
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Move down"
              onClick={() =>
                dispatch({
                  type: "MOVE_ELEMENT",
                  payload: { elementId: el.id, direction: "down" },
                })
              }
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Duplicate (⌘D)"
              onClick={() =>
                dispatch({
                  type: "DUPLICATE_ELEMENT",
                  payload: { elementId: el.id },
                })
              }
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Delete (⌫)"
              onClick={() =>
                dispatch({
                  type: "DELETE_ELEMENT",
                  payload: { elementDetails: el },
                })
              }
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* State (Normal / Hover) + Active Breakpoint Indicator */}
      {hasSelection && !isBody && (
        <div className="space-y-2 border-b border-border/70 bg-card/40 px-3.5 py-2.5">
          <div className="grid grid-cols-2 rounded-lg border border-border/80 bg-card p-0.5 text-[11px]">
            <button
              type="button"
              data-testid="state-normal"
              onClick={() => setStyleState("normal")}
              className={cn(
                "rounded-md py-1 font-medium transition-colors",
                styleState === "normal"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Normal
            </button>
            <button
              type="button"
              data-testid="state-hover"
              onClick={() => setStyleState("hover")}
              className={cn(
                "rounded-md py-1 font-medium transition-colors",
                styleState === "hover"
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Hover
            </button>
          </div>

          <div
            data-testid="inspector-context-badge"
            className="flex items-center justify-between font-mono text-[10px] text-muted-foreground"
          >
            <span>
              {styleState === "hover"
                ? "Editing :hover styles"
                : device === "Desktop"
                  ? "Base Desktop styles"
                  : `Editing ${device} override`}
            </span>
            {styleState === "normal" && device !== "Desktop" && (
              <div className="flex items-center gap-1.5">
                {((device === "Tablet" &&
                  el.tabletStyles &&
                  Object.keys(el.tabletStyles).length > 0) ||
                  (device === "Mobile" &&
                    el.mobileStyles &&
                    Object.keys(el.mobileStyles).length > 0)) && (
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({
                        type: "UPDATE_ELEMENT",
                        payload: {
                          elementDetails: {
                            ...el,
                            ...(device === "Tablet"
                              ? { tabletStyles: {} }
                              : { mobileStyles: {} }),
                          },
                        },
                      });
                      toast.success(`Reset ${device} overrides`);
                    }}
                    className="rounded border border-border/80 bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:border-primary hover:text-primary"
                  >
                    Reset overrides
                  </button>
                )}
                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary">
                  {device}
                </span>
              </div>
            )}
          </div>

          {!Array.isArray(el.content) && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] text-muted-foreground shrink-0">
                Anchor #
              </span>
              <input
                type="text"
                aria-label="Element Anchor ID"
                placeholder="e.g. pricing"
                value={String((el.content as any)?.anchorId || "")}
                onChange={(e) => {
                  if (Array.isArray(el.content)) return;
                  dispatch({
                    type: "UPDATE_ELEMENT",
                    payload: {
                      elementDetails: {
                        ...el,
                        content: {
                          ...el.content,
                          anchorId: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""),
                        } as any,
                      },
                    },
                  });
                }}
                className="h-6 flex-1 rounded border border-border/70 bg-background px-2 font-mono text-[10px] text-foreground outline-none focus:border-primary"
              />
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {!hasSelection ? (
          <div className="space-y-4 py-6 text-center">
            <p className="text-xs font-medium text-foreground">
              Select any element on the canvas
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Double-click text for rich inline formatting, or right-click any
              element for quick actions.
            </p>
            <div className="rounded-xl border border-border/70 bg-card/60 p-3 text-left space-y-1.5 font-mono text-[10px] text-muted-foreground">
              <div className="flex justify-between">
                <span>Save page</span>
                <span>⌘S</span>
              </div>
              <div className="flex justify-between">
                <span>Wireframe mode</span>
                <span>⌘E</span>
              </div>
              <div className="flex justify-between">
                <span>Copy / Paste styles</span>
                <span>⌘⌥C / ⌘⌥V</span>
              </div>
              <div className="flex justify-between">
                <span>Undo / Redo</span>
                <span>⌘Z / ⌘⇧Z</span>
              </div>
              <div className="flex justify-between">
                <span>Duplicate / Delete</span>
                <span>⌘D / ⌫</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Figma-Style Auto Layout & Full Responsive Sizing */}
            {styleState === "normal" && (
              <section className="space-y-3 border-b border-border/60 pb-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Auto Layout
                  </p>
                  {isContainerEl && (
                    <button
                      type="button"
                      data-testid="toggle-auto-layout"
                      onClick={() =>
                        updateAutoLayout({
                          enabled: !el.autoLayout?.enabled,
                        })
                      }
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium transition-colors",
                        el.autoLayout?.enabled
                          ? "border-primary/50 bg-primary/15 text-primary"
                          : "border-border/80 bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {el.autoLayout?.enabled ? "Active" : "+ Enable"}
                    </button>
                  )}
                </div>

                {/* Width Sizing Mode for ALL elements (Fill / Hug / Fixed) */}
                {!isBody && (
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Width Sizing
                    </label>
                    <div className="grid grid-cols-3 rounded-lg border border-border/80 bg-card p-0.5 text-[11px]">
                      {(
                        [
                          { id: "fill", label: "Fill" },
                          { id: "hug", label: "Hug" },
                          { id: "fixed", label: "Fixed" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateAutoLayout({ widthMode: m.id })}
                          className={cn(
                            "rounded-md py-1 font-medium transition-colors",
                            (el.autoLayout?.widthMode || "fixed") === m.id
                              ? "bg-muted text-primary"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isContainerEl && el.autoLayout?.enabled && (
                  <div className="space-y-3 pt-1">
                    {/* Layout Mode: Vertical Stack / Horizontal Row / Responsive Grid */}
                    <div className="grid grid-cols-3 rounded-lg border border-border/80 bg-card p-0.5 text-[11px]">
                      {(
                        [
                          { id: "stack-v", label: "Stack", icon: ArrowDown },
                          { id: "stack-h", label: "Row", icon: ArrowRight },
                          { id: "grid", label: "Grid", icon: Grid2x2 },
                        ] as const
                      ).map((m) => {
                        const Icon = m.icon;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            data-testid={`al-mode-${m.id}`}
                            onClick={() => updateAutoLayout({ mode: m.id })}
                            className={cn(
                              "flex items-center justify-center gap-1 rounded-md py-1.5 font-medium transition-colors",
                              el.autoLayout?.mode === m.id
                                ? "bg-muted text-primary"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <Icon className="h-3 w-3" />
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Responsive Grid Columns per Breakpoint */}
                    {el.autoLayout.mode === "grid" && (
                      <div className="grid grid-cols-3 gap-1.5">
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground">
                            Desktop cols
                          </label>
                          <Input
                            data-testid="al-cols-desktop"
                            type="number"
                            min={1}
                            max={6}
                            value={el.autoLayout.columnsDesktop ?? 3}
                            onChange={(e) =>
                              updateAutoLayout({
                                columnsDesktop: Number(e.target.value),
                              })
                            }
                            className="h-7 font-mono text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground">
                            Tablet cols
                          </label>
                          <Input
                            data-testid="al-cols-tablet"
                            type="number"
                            min={1}
                            max={4}
                            value={el.autoLayout.columnsTablet ?? 2}
                            onChange={(e) =>
                              updateAutoLayout({
                                columnsTablet: Number(e.target.value),
                              })
                            }
                            className="h-7 font-mono text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground">
                            Mobile cols
                          </label>
                          <Input
                            data-testid="al-cols-mobile"
                            type="number"
                            min={1}
                            max={2}
                            value={el.autoLayout.columnsMobile ?? 1}
                            onChange={(e) =>
                              updateAutoLayout({
                                columnsMobile: Number(e.target.value),
                              })
                            }
                            className="h-7 font-mono text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* Figma 9-Point Alignment Matrix + Gap */}
                    <div className="grid grid-cols-2 gap-3 items-start">
                      <div className="space-y-1">
                        <label className="text-[10.5px] text-muted-foreground">
                          Alignment
                        </label>
                        <div className="grid grid-cols-3 gap-1 rounded-lg border border-border/80 bg-card p-1.5">
                          {(
                            [
                              ["flex-start", "flex-start"],
                              ["center", "flex-start"],
                              ["flex-end", "flex-start"],
                              ["flex-start", "center"],
                              ["center", "center"],
                              ["flex-end", "center"],
                              ["flex-start", "flex-end"],
                              ["center", "flex-end"],
                              ["flex-end", "flex-end"],
                            ] as const
                          ).map(([align, justify], idx) => {
                            const isActive =
                              el.autoLayout?.alignItems === align &&
                              el.autoLayout?.justifyContent === justify;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  updateAutoLayout({
                                    alignItems: align,
                                    justifyContent: justify,
                                  })
                                }
                                className={cn(
                                  "flex h-5 items-center justify-center rounded transition-colors hover:bg-muted",
                                  isActive && "bg-primary/20"
                                )}
                                title={`Align ${align} / ${justify}`}
                              >
                                <span
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    isActive
                                      ? "bg-primary scale-125"
                                      : "bg-muted-foreground/50"
                                  )}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="space-y-1">
                          <label className="text-[10.5px] text-muted-foreground">
                            Gap (px)
                          </label>
                          <Input
                            type="number"
                            min={0}
                            max={120}
                            value={el.autoLayout.gap ?? 16}
                            onChange={(e) =>
                              updateAutoLayout({ gap: Number(e.target.value) })
                            }
                            className="h-7 font-mono text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10.5px] text-muted-foreground">
                            Max Width
                          </label>
                          <select
                            value={el.autoLayout.maxWidth || "none"}
                            onChange={(e) =>
                              updateAutoLayout({ maxWidth: e.target.value })
                            }
                            className="h-7 w-full rounded-md border border-input bg-background px-1.5 font-mono text-[10.5px]"
                          >
                            <option value="none">Full (100%)</option>
                            <option value="1200px">1200px</option>
                            <option value="960px">960px</option>
                            <option value="720px">720px</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Automatic Responsive Toggles */}
                    <div className="flex flex-wrap gap-1.5">
                      {el.autoLayout.mode === "stack-h" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateAutoLayout({
                                autoStackOnMobile:
                                  el.autoLayout?.autoStackOnMobile === false,
                              })
                            }
                            className={cn(
                              "rounded-md border px-2 py-1 text-[10px] font-medium transition-colors",
                              el.autoLayout.autoStackOnMobile !== false
                                ? "border-primary/40 bg-primary/10 text-primary"
                                : "border-border/70 bg-card text-muted-foreground"
                            )}
                          >
                            Auto-stack Mobile
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateAutoLayout({
                                wrap: !el.autoLayout?.wrap,
                              })
                            }
                            className={cn(
                              "rounded-md border px-2 py-1 text-[10px] font-medium transition-colors",
                              el.autoLayout.wrap
                                ? "border-primary/40 bg-primary/10 text-primary"
                                : "border-border/70 bg-card text-muted-foreground"
                            )}
                          >
                            Wrap items
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateAutoLayout({
                            fluidPadding: el.autoLayout?.fluidPadding === false,
                          })
                        }
                        className={cn(
                          "rounded-md border px-2 py-1 text-[10px] font-medium transition-colors",
                          el.autoLayout.fluidPadding !== false
                            ? "border-primary/40 bg-primary/10 text-primary"
                            : "border-border/70 bg-card text-muted-foreground"
                        )}
                      >
                        Fluid padding
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Contextual Content Section */}
            {!Array.isArray(el.content) && styleState === "normal" && (
              <section className="space-y-2.5 border-b border-border/60 pb-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Content
                </p>

                {el.type === "link" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Label
                      </label>
                      <Input
                        value={el.content.innerText || ""}
                        onChange={(e) =>
                          updateContent({ innerText: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Destination URL
                      </label>
                      {funnelPages.length > 0 && (
                        <select
                          aria-label="Link to funnel step"
                          data-testid="funnel-step-link-picker"
                          value={
                            funnelPages.some(
                              (p) =>
                                `/${p.pathName}` ===
                                (!Array.isArray(el.content)
                                  ? el.content.href
                                  : "")
                            )
                              ? !Array.isArray(el.content)
                                ? el.content.href || ""
                                : ""
                              : ""
                          }
                          onChange={(e) => {
                            if (e.target.value) {
                              updateContent({ href: e.target.value });
                            }
                          }}
                          className="mb-1.5 h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                        >
                          <option value="">Jump to funnel step…</option>
                          {funnelPages.map((p, idx) => (
                            <option key={p.id} value={`/${p.pathName}`}>
                              Step {idx + 1}: {p.name} (/{p.pathName})
                            </option>
                          ))}
                        </select>
                      )}
                      <Input
                        value={el.content.href || ""}
                        onChange={(e) =>
                          updateContent({ href: e.target.value })
                        }
                        placeholder="https://... or /checkout"
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </>
                )}

                {el.type === "image" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Image URL
                      </label>
                      <Input
                        value={el.content.src || ""}
                        onChange={(e) => updateContent({ src: e.target.value })}
                        placeholder="https://..."
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Alt Text
                      </label>
                      <Input
                        value={el.content.alt || ""}
                        onChange={(e) => updateContent({ alt: e.target.value })}
                        className="h-8 text-xs"
                      />
                    </div>
                  </>
                )}

                {el.type === "video" && (
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Embed URL
                    </label>
                    <Input
                      value={el.content.src || ""}
                      onChange={(e) => updateContent({ src: e.target.value })}
                      placeholder="https://www.youtube.com/embed/..."
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                )}

                {el.type === "contactForm" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Form Title
                      </label>
                      <Input
                        value={el.content.formTitle || ""}
                        onChange={(e) =>
                          updateContent({ formTitle: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Subtitle
                      </label>
                      <Input
                        value={el.content.formDescription || ""}
                        onChange={(e) =>
                          updateContent({ formDescription: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Button Label
                      </label>
                      <Input
                        value={el.content.formButton || ""}
                        onChange={(e) =>
                          updateContent({ formButton: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <label className="text-[11px] text-muted-foreground">
                        Extra Form Fields
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { key: "showPhone", label: "Phone" },
                            { key: "showCompany", label: "Company" },
                            { key: "showMessage", label: "Message" },
                          ] as const
                        ).map((f) => {
                          const on = Boolean(
                            !Array.isArray(el.content) && el.content[f.key]
                          );
                          return (
                            <button
                              key={f.key}
                              type="button"
                              onClick={() => updateContent({ [f.key]: !on })}
                              className={cn(
                                "rounded-md border py-1 text-[10.5px] font-medium transition-colors",
                                on
                                  ? "border-primary/50 bg-primary/15 text-primary"
                                  : "border-border/80 bg-card text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {el.type === "navbar" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Brand Name
                      </label>
                      <Input
                        value={el.content.brandName || ""}
                        onChange={(e) =>
                          updateContent({ brandName: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          CTA Label
                        </label>
                        <Input
                          value={el.content.ctaLabel || ""}
                          onChange={(e) =>
                            updateContent({ ctaLabel: e.target.value })
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          CTA Link
                        </label>
                        <Input
                          value={el.content.ctaHref || ""}
                          onChange={(e) =>
                            updateContent({ ctaHref: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] text-muted-foreground">
                          Nav Links ({(el.content.navLinks || []).length})
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateContent({
                              navLinks: [
                                ...(el.content.navLinks || []),
                                { label: "New Link", href: "#" },
                              ],
                            })
                          }
                          className="rounded border border-border px-1.5 py-0.5 text-[10px] hover:border-primary hover:text-primary"
                        >
                          + Add
                        </button>
                      </div>
                      {(el.content.navLinks || []).map((link, idx) => (
                        <div key={idx} className="flex items-center gap-1">
                          <Input
                            value={link.label}
                            onChange={(e) => {
                              const next = [...(el.content.navLinks || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              updateContent({ navLinks: next });
                            }}
                            className="h-7 text-[11px]"
                            placeholder="Label"
                          />
                          <Input
                            value={link.href}
                            onChange={(e) => {
                              const next = [...(el.content.navLinks || [])];
                              next[idx] = { ...next[idx], href: e.target.value };
                              updateContent({ navLinks: next });
                            }}
                            className="h-7 font-mono text-[11px]"
                            placeholder="#href"
                          />
                          <button
                            type="button"
                            aria-label="Remove nav link"
                            onClick={() =>
                              updateContent({
                                navLinks: (el.content.navLinks || []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="px-1 text-xs text-muted-foreground hover:text-destructive"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {(el.type === "pricing" ||
                  el.type === "faq" ||
                  el.type === "testimonials" ||
                  el.type === "tabs" ||
                  el.type === "countdown") && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Section Heading
                      </label>
                      <Input
                        value={el.content.heading || ""}
                        onChange={(e) =>
                          updateContent({ heading: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    {(el.type === "pricing" ||
                      el.type === "faq" ||
                      el.type === "countdown") && (
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          Subheading
                        </label>
                        <Input
                          value={el.content.subheading || ""}
                          onChange={(e) =>
                            updateContent({ subheading: e.target.value })
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                    )}
                    {el.type === "countdown" && (
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          Target Date (ISO)
                        </label>
                        <Input
                          value={el.content.targetDate || ""}
                          onChange={(e) =>
                            updateContent({ targetDate: e.target.value })
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                    )}
                    {(el.type === "faq" ||
                      el.type === "testimonials" ||
                      el.type === "stats" ||
                      el.type === "tabs") && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] text-muted-foreground">
                            Items ({(el.content.items || []).length})
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateContent({
                                items: [
                                  ...(el.content.items || []),
                                  {
                                    title: "New Item",
                                    body: "Details",
                                    value: el.type === "stats" ? "99%" : undefined,
                                  },
                                ],
                              })
                            }
                            className="rounded border border-border px-1.5 py-0.5 text-[10px] hover:border-primary hover:text-primary"
                          >
                            + Add Item
                          </button>
                        </div>
                        {(el.content.items || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="space-y-1 rounded-md border border-border/60 p-1.5"
                          >
                            <div className="flex items-center gap-1">
                              <Input
                                value={item.title}
                                onChange={(e) => {
                                  const next = [...(el.content.items || [])];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  updateContent({ items: next });
                                }}
                                className="h-7 text-[11px]"
                                placeholder="Title"
                              />
                              <button
                                type="button"
                                aria-label="Remove item"
                                onClick={() =>
                                  updateContent({
                                    items: (el.content.items || []).filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="px-1 text-xs text-muted-foreground hover:text-destructive"
                              >
                                ×
                              </button>
                            </div>
                            <Input
                              value={item.body}
                              onChange={(e) => {
                                const next = [...(el.content.items || [])];
                                next[idx] = { ...next[idx], body: e.target.value };
                                updateContent({ items: next });
                              }}
                              className="h-7 text-[11px]"
                              placeholder="Body"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {el.type === "embed" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Widget Title
                      </label>
                      <Input
                        value={el.content.heading || ""}
                        onChange={(e) =>
                          updateContent({ heading: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Iframe Embed URL
                      </label>
                      <Input
                        value={el.content.embedUrl || ""}
                        onChange={(e) =>
                          updateContent({ embedUrl: e.target.value })
                        }
                        placeholder="https://cal.com/..."
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </>
                )}

                {el.type === "icon" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Icon
                      </label>
                      <select
                        value={el.content.iconName || "Sparkles"}
                        onChange={(e) =>
                          updateContent({ iconName: e.target.value })
                        }
                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {AVAILABLE_EDITOR_ICONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Size (px)
                      </label>
                      <Input
                        type="number"
                        min={16}
                        max={96}
                        value={el.content.iconSize || 32}
                        onChange={(e) =>
                          updateContent({ iconSize: Number(e.target.value) })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </>
                )}
              </section>
            )}

            {/* Typography */}
            {(el.type === "text" || el.type === "link") && (
              <section className="space-y-3 border-b border-border/60 pb-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Typography
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Size
                    </label>
                    <Input
                      data-testid="inspector-font-size"
                      value={String(activeStyles.fontSize || "")}
                      onChange={(e) =>
                        updateStyle({ fontSize: e.target.value })
                      }
                      placeholder="16px"
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Weight
                    </label>
                    <select
                      value={String(activeStyles.fontWeight || "400")}
                      onChange={(e) =>
                        updateStyle({ fontWeight: e.target.value })
                      }
                      className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Alignment
                  </label>
                  <div className="grid grid-cols-3 rounded-lg border border-border/80 bg-card p-0.5">
                    {(
                      [
                        { val: "left", icon: AlignLeft },
                        { val: "center", icon: AlignCenter },
                        { val: "right", icon: AlignRight },
                      ] as const
                    ).map((a) => {
                      const Icon = a.icon;
                      return (
                        <button
                          key={a.val}
                          type="button"
                          onClick={() => updateStyle({ textAlign: a.val })}
                          className={cn(
                            "flex h-7 items-center justify-center rounded-md transition-colors",
                            activeStyles.textAlign === a.val
                              ? "bg-muted text-primary"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ColorPickerField
                  label="Text Color"
                  value={activeStyles.color}
                  onChange={(hex) => updateStyle({ color: hex })}
                />
              </section>
            )}

            {/* Background, Gradient & Effects */}
            <section className="space-y-3 border-b border-border/60 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Background & Effects
              </p>

              <ColorPickerField
                label="Fill Color"
                value={activeStyles.backgroundColor}
                onChange={(hex) =>
                  updateStyle({ backgroundColor: hex, backgroundImage: undefined })
                }
              />

              {/* Linear Gradient Builder */}
              <div className="space-y-2 rounded-lg border border-border/70 bg-card/50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Linear Gradient
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateStyle({
                        backgroundImage: `linear-gradient(${gradAngle}deg, ${gradStart}, ${gradEnd})`,
                      })
                    }
                    className="rounded bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-medium text-primary hover:bg-primary/25"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={gradStart}
                    onChange={(e) => setGradStart(e.target.value)}
                    className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
                  />
                  <input
                    type="color"
                    value={gradEnd}
                    onChange={(e) => setGradEnd(e.target.value)}
                    className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
                  />
                  <Input
                    type="number"
                    value={gradAngle}
                    onChange={(e) => setGradAngle(Number(e.target.value))}
                    className="h-6 flex-1 font-mono text-[10px]"
                    title="Angle (deg)"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground">
                  Shadow
                </label>
                <div className="grid grid-cols-5 rounded-lg border border-border/80 bg-card p-0.5">
                  {SHADOW_PRESETS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => updateStyle({ boxShadow: s.val })}
                      className={cn(
                        "rounded-md py-1 text-[10px] font-medium transition-colors",
                        activeStyles.boxShadow === s.val
                          ? "bg-muted text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground">
                  Corner Radius
                </label>
                <div className="grid grid-cols-3 rounded-lg border border-border/80 bg-card p-0.5">
                  {RADIUS_PRESETS.map((r) => (
                    <button
                      key={r.label}
                      type="button"
                      onClick={() => updateStyle({ borderRadius: r.val })}
                      className={cn(
                        "rounded-md py-1 text-[11px] font-medium transition-colors",
                        activeStyles.borderRadius === r.val
                          ? "bg-muted text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Opacity</span>
                  <span className="font-mono">
                    {parseOpacityPercent(activeStyles.opacity)}%
                  </span>
                </div>
                <Slider
                  min={10}
                  max={100}
                  step={5}
                  value={[parseOpacityPercent(activeStyles.opacity)]}
                  onValueChange={([v]) => updateStyle({ opacity: v / 100 })}
                />
              </div>
            </section>

            {/* Visual 4-Sided Box Model (Padding & Margin) */}
            <section className="space-y-3 border-b border-border/60 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Spacing (Box Model)
              </p>

              {/* Interactive Margin -> Padding nested box */}
              <div className="rounded-xl border border-dashed border-amber-500/35 bg-amber-500/[0.04] p-2.5">
                <p className="mb-1.5 text-center font-mono text-[9px] uppercase text-amber-400/80">
                  Margin
                </p>
                <div className="grid grid-cols-3 items-center gap-1.5">
                  <div />
                  <Input
                    value={String(activeStyles.marginTop || "")}
                    onChange={(e) => updateStyle({ marginTop: e.target.value })}
                    placeholder="0"
                    className="h-6 px-1 text-center font-mono text-[10px]"
                  />
                  <div />

                  <Input
                    value={String(activeStyles.marginLeft || "")}
                    onChange={(e) =>
                      updateStyle({ marginLeft: e.target.value })
                    }
                    placeholder="0"
                    className="h-6 px-1 text-center font-mono text-[10px]"
                  />

                  {/* Inner Padding Box */}
                  <div className="rounded-lg border border-primary/40 bg-primary/[0.06] p-1.5 space-y-1">
                    <p className="text-center font-mono text-[8.5px] uppercase text-primary">
                      Padding
                    </p>
                    <Input
                      value={String(activeStyles.paddingTop || "")}
                      onChange={(e) =>
                        updateStyle({ paddingTop: e.target.value })
                      }
                      placeholder="T"
                      className="h-5 px-1 text-center font-mono text-[9.5px]"
                    />
                    <div className="grid grid-cols-2 gap-1">
                      <Input
                        value={String(activeStyles.paddingLeft || "")}
                        onChange={(e) =>
                          updateStyle({ paddingLeft: e.target.value })
                        }
                        placeholder="L"
                        className="h-5 px-1 text-center font-mono text-[9.5px]"
                      />
                      <Input
                        value={String(activeStyles.paddingRight || "")}
                        onChange={(e) =>
                          updateStyle({ paddingRight: e.target.value })
                        }
                        placeholder="R"
                        className="h-5 px-1 text-center font-mono text-[9.5px]"
                      />
                    </div>
                    <Input
                      value={String(activeStyles.paddingBottom || "")}
                      onChange={(e) =>
                        updateStyle({ paddingBottom: e.target.value })
                      }
                      placeholder="B"
                      className="h-5 px-1 text-center font-mono text-[9.5px]"
                    />
                  </div>

                  <Input
                    value={String(activeStyles.marginRight || "")}
                    onChange={(e) =>
                      updateStyle({ marginRight: e.target.value })
                    }
                    placeholder="0"
                    className="h-6 px-1 text-center font-mono text-[10px]"
                  />

                  <div />
                  <Input
                    value={String(activeStyles.marginBottom || "")}
                    onChange={(e) =>
                      updateStyle({ marginBottom: e.target.value })
                    }
                    placeholder="0"
                    className="h-6 px-1 text-center font-mono text-[10px]"
                  />
                  <div />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Gap
                  </label>
                  <Input
                    value={String(activeStyles.gap || "")}
                    onChange={(e) => updateStyle({ gap: e.target.value })}
                    placeholder="16px"
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Height
                  </label>
                  <Input
                    value={String(activeStyles.height || "")}
                    onChange={(e) => updateStyle({ height: e.target.value })}
                    placeholder="auto"
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
            </section>

            {/* Scroll-Reveal Animation */}
            {!isBody && styleState === "normal" && (
              <section className="space-y-2.5 border-b border-border/60 pb-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Scroll Animation
                </p>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Entrance Preset
                  </label>
                  <select
                    data-testid="inspector-animation-preset"
                    value={el.animation?.preset || "none"}
                    onChange={(e) =>
                      updateAnimation({
                        preset: e.target.value as AnimationPreset,
                      })
                    }
                    className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="fade-up">Fade Up</option>
                    <option value="fade-in">Fade In</option>
                    <option value="slide-left">Slide Left</option>
                    <option value="slide-right">Slide Right</option>
                    <option value="zoom-in">Zoom In</option>
                  </select>
                </div>
                {el.animation?.preset && el.animation.preset !== "none" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Duration (s)
                      </label>
                      <Input
                        type="number"
                        min={0.1}
                        max={2}
                        step={0.1}
                        value={el.animation.duration ?? 0.5}
                        onChange={(e) =>
                          updateAnimation({ duration: Number(e.target.value) })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Delay (s)
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={2}
                        step={0.1}
                        value={el.animation.delay ?? 0}
                        onChange={(e) =>
                          updateAnimation({ delay: Number(e.target.value) })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Per-Device Responsive Visibility */}
            {!isBody && styleState === "normal" && (
              <section className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Responsive Visibility
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "Desktop", icon: Laptop },
                      { id: "Tablet", icon: Tablet },
                      { id: "Mobile", icon: Smartphone },
                    ] as const
                  ).map((d) => {
                    const Icon = d.icon;
                    const isHidden = Boolean(el.hiddenOn?.includes(d.id));
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDeviceVisibility(d.id)}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-medium transition-colors",
                          isHidden
                            ? "border-border/60 bg-muted/40 text-muted-foreground/60 line-through"
                            : "border-primary/40 bg-primary/10 text-primary"
                        )}
                      >
                        {isHidden ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <Eye className="h-3 w-3" />
                        )}
                        <Icon className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
