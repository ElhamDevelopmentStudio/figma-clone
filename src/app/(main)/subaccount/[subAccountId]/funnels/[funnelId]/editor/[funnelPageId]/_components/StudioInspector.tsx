"use client";

import React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useEditor } from "@/providers/editor/editor-provider";
import { Input } from "@/components/ui/input";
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

const PADDING_PRESETS = [
  { label: "None", val: "0px" },
  { label: "S", val: "16px" },
  { label: "M", val: "32px" },
  { label: "L", val: "64px" },
];

const RADIUS_PRESETS = [
  { label: "Sharp", val: "0px" },
  { label: "Soft", val: "12px" },
  { label: "Pill", val: "999px" },
];

function parseOpacityPercent(val: React.CSSProperties["opacity"]): number {
  if (val === undefined || val === null || val === "") return 100;
  if (typeof val === "string" && val.trim().endsWith("%")) {
    const n = parseFloat(val);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 100;
  }
  const n = Number(val);
  if (!Number.isFinite(n)) return 100;
  return n <= 1 ? Math.round(n * 100) : Math.min(100, Math.max(0, Math.round(n)));
}

export default function StudioInspector() {
  const { state, dispatch } = useEditor();
  const el = state.editor.selectedElement;

  if (state.editor.previewMode) return null;

  const hasSelection = Boolean(el?.id && el.type !== null);
  const isBody = el?.type === "__body";

  const updateStyle = (patch: React.CSSProperties) => {
    if (!hasSelection) return;
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          styles: {
            ...el.styles,
            ...patch,
          },
        },
      },
    });
  };

  const updateContent = (patch: Record<string, string>) => {
    if (!hasSelection || Array.isArray(el.content)) return;
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...el,
          content: {
            ...el.content,
            ...patch,
          },
        },
      },
    });
  };

  return (
    <aside className="hidden xl:flex w-[280px] shrink-0 flex-col border-l border-border/80 bg-background select-none">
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
              title="Move up"
              onClick={() =>
                dispatch({
                  type: "MOVE_ELEMENT",
                  payload: { elementId: el.id, direction: "up" },
                })
              }
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ArrowUp className="h-3.5 w-3.5" />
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
              <ArrowDown className="h-3.5 w-3.5" />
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
              <Copy className="h-3.5 w-3.5" />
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
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {!hasSelection ? (
          <div className="space-y-4 py-6 text-center">
            <p className="text-xs font-medium text-foreground">
              Select any element on the canvas
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Click a section, heading, button, or image to customize its
              content, colors, and spacing.
            </p>
            <div className="rounded-xl border border-border/70 bg-card/60 p-3 text-left space-y-1.5 font-mono text-[10px] text-muted-foreground">
              <div className="flex justify-between">
                <span>Save page</span>
                <span>⌘S</span>
              </div>
              <div className="flex justify-between">
                <span>Undo / Redo</span>
                <span>⌘Z / ⌘⇧Z</span>
              </div>
              <div className="flex justify-between">
                <span>Duplicate</span>
                <span>⌘D</span>
              </div>
              <div className="flex justify-between">
                <span>Delete</span>
                <span>⌫</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Contextual Content Section */}
            {!Array.isArray(el.content) && (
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
                      <Input
                        value={el.content.href || ""}
                        onChange={(e) =>
                          updateContent({ href: e.target.value })
                        }
                        placeholder="https://..."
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
                      value={String(el.styles.fontSize || "16px")}
                      onChange={(e) =>
                        updateStyle({ fontSize: e.target.value })
                      }
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Weight
                    </label>
                    <select
                      value={String(el.styles.fontWeight || "400")}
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
                            el.styles.textAlign === a.val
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

                <div className="space-y-1.5">
                  <label className="text-[11px] text-muted-foreground">
                    Text Color
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateStyle({ color: hex })}
                        style={{ backgroundColor: hex }}
                        className={cn(
                          "h-5 w-5 rounded-full border border-border/80 transition-transform hover:scale-110",
                          el.styles.color === hex &&
                            "ring-2 ring-primary ring-offset-1 ring-offset-background"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Background & Surface */}
            <section className="space-y-3 border-b border-border/60 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Background & Shape
              </p>

              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground">
                  Fill Color
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateStyle({ backgroundColor: hex })}
                      style={{ backgroundColor: hex }}
                      className={cn(
                        "h-5 w-5 rounded-full border border-border/80 transition-transform hover:scale-110",
                        el.styles.backgroundColor === hex &&
                          "ring-2 ring-primary ring-offset-1 ring-offset-background"
                      )}
                    />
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
                        el.styles.borderRadius === r.val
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
                    {parseOpacityPercent(el.styles.opacity)}%
                  </span>
                </div>
                <Slider
                  min={10}
                  max={100}
                  step={5}
                  value={[parseOpacityPercent(el.styles.opacity)]}
                  onValueChange={([v]) => updateStyle({ opacity: v / 100 })}
                />
              </div>
            </section>

            {/* Spacing */}
            <section className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Spacing
              </p>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground">
                  Quick Padding
                </label>
                <div className="grid grid-cols-4 rounded-lg border border-border/80 bg-card p-0.5">
                  {PADDING_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() =>
                        updateStyle({
                          paddingTop: p.val,
                          paddingBottom: p.val,
                          paddingLeft: p.val,
                          paddingRight: p.val,
                        })
                      }
                      className={cn(
                        "rounded-md py-1 text-[11px] font-medium transition-colors",
                        el.styles.paddingTop === p.val
                          ? "bg-muted text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">
                    Gap
                  </label>
                  <Input
                    value={String(el.styles.gap || "")}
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
                    value={String(el.styles.height || "")}
                    onChange={(e) => updateStyle({ height: e.target.value })}
                    placeholder="auto"
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
