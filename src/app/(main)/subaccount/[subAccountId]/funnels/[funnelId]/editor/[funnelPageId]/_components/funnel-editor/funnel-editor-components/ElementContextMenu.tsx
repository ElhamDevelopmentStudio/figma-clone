/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { createElementByType } from "@/lib/editor-blocks";
import { getFunnel, getMedia } from "@/lib/queries";
import { getSubaccountAutomations } from "@/lib/automations/actions";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  ClipboardPaste,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  FormInput,
  Heading1,
  Heading2,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Loader2,
  Lock,
  Paintbrush,
  Pilcrow,
  Plus,
  Rows3,
  Trash2,
  Type,
  Unlock,
  Video,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = {
  element: EditorElement;
  children: React.ReactNode;
};

type QuickModalMode =
  | null
  | "button-trigger"
  | "image-picker"
  | "text-edit"
  | "media-url"
  | "form-config"
  | "section-content";

type MediaFile = {
  id: string;
  name: string;
  link: string;
};

type AutomationSummary = {
  id: string;
  name: string;
  triggerType: string;
  published: boolean;
};

type FunnelPageItem = {
  id: string;
  name: string;
  pathName: string;
};

export type InlineButtonConfig = {
  label: string;
  href: string;
  triggerAction?: "link" | "scroll" | "automation";
  automationId?: string;
  triggerToast?: string;
};

/**
 * Element-specific right-click context menu for CTA buttons nested inside
 * composite interactive blocks (e.g., Pricing cards, Navbar CTA).
 */
export function InlineButtonContextMenu({
  badgeLabel,
  config,
  onSave,
  children,
}: {
  badgeLabel: string;
  config: InlineButtonConfig;
  onSave: (next: InlineButtonConfig) => void;
  children: React.ReactNode;
}) {
  const { state, subAccountId, funnelId } = useEditor();
  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const [open, setOpen] = useState(false);

  const [btnLabel, setBtnLabel] = useState(config.label);
  const [triggerAction, setTriggerAction] = useState<
    "link" | "scroll" | "automation"
  >(config.triggerAction || "link");
  const [btnHref, setBtnHref] = useState(config.href || "#");
  const [automationId, setAutomationId] = useState(config.automationId || "");
  const [triggerToast, setTriggerToast] = useState(
    config.triggerToast || "Workflow triggered!"
  );
  const [automations, setAutomations] = useState<AutomationSummary[]>([]);
  const [funnelPages, setFunnelPages] = useState<FunnelPageItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([
      subAccountId ? getSubaccountAutomations(subAccountId) : Promise.resolve([]),
      funnelId ? getFunnel(funnelId) : Promise.resolve(null),
    ])
      .then(([autos, funnel]) => {
        setAutomations(
          (autos || []).map((a) => ({
            id: a.id,
            name: a.name,
            triggerType: a.triggerType,
            published: a.published,
          }))
        );
        setFunnelPages(
          (funnel?.FunnelPages || []).map((p) => ({
            id: p.id,
            name: p.name,
            pathName: p.pathName,
          }))
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, subAccountId, funnelId]);

  if (!isEdit) return <>{children}</>;

  const openTriggerDialog = () => {
    setBtnLabel(config.label);
    setTriggerAction(config.triggerAction || "link");
    setBtnHref(config.href || "#");
    setAutomationId(config.automationId || "");
    setTriggerToast(config.triggerToast || "Workflow triggered!");
    setOpen(true);
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-60 border-border/80 bg-card/95 backdrop-blur-md">
          <ContextMenuLabel className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            <span className="truncate">{badgeLabel}</span>
            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] text-primary">
              button
            </span>
          </ContextMenuLabel>

          <ContextMenuItem
            onSelect={openTriggerDialog}
            className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
          >
            <Zap className="h-3.5 w-3.5" />
            Set Click Action / Trigger…
          </ContextMenuItem>

          <ContextMenuItem onSelect={openTriggerDialog} className="gap-2 text-xs">
            <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
            Edit Label & Destination…
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-emerald-500" />
              Button Action & Trigger
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configure what happens when a visitor clicks &ldquo;{config.label}
              &rdquo;.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Button Label</Label>
              <Input
                value={btnLabel}
                onChange={(e) => setBtnLabel(e.target.value)}
                placeholder="Get Started"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">On Click Action</Label>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border/80 bg-muted/40 p-1">
                {(
                  [
                    { id: "link", label: "Open Link" },
                    { id: "scroll", label: "Scroll To" },
                    { id: "automation", label: "Automation" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTriggerAction(tab.id)}
                    className={cn(
                      "rounded-md py-1.5 text-xs font-medium transition-colors",
                      triggerAction === tab.id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {triggerAction === "link" && (
              <div className="space-y-2.5">
                <div className="space-y-1.5">
                  <Label className="text-xs">Destination URL or Path</Label>
                  <Input
                    value={btnHref}
                    onChange={(e) => setBtnHref(e.target.value)}
                    placeholder="https://... or /checkout"
                    className="h-9 font-mono text-xs"
                  />
                </div>
                {funnelPages.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">
                      Or jump to a funnel step:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {funnelPages.map((p) => {
                        const target = p.pathName ? `/${p.pathName}` : "/";
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setBtnHref(target)}
                            className={cn(
                              "rounded-md border px-2 py-1 text-[11px] transition-colors",
                              btnHref === target
                                ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                                : "border-border/70 hover:border-foreground/30"
                            )}
                          >
                            {p.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {triggerAction === "scroll" && (
              <div className="space-y-1.5">
                <Label className="text-xs">Section Anchor ID</Label>
                <Input
                  value={btnHref}
                  onChange={(e) => setBtnHref(e.target.value)}
                  placeholder="#checkout"
                  className="h-9 font-mono text-xs"
                />
              </div>
            )}

            {triggerAction === "automation" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Select Workflow to Trigger</Label>
                  {loading ? (
                    <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Loading workspace automations…
                    </div>
                  ) : automations.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border/80 p-3 text-xs text-muted-foreground">
                      No automations found in this sub-account yet. Create one in
                      the Automations Hub first.
                    </p>
                  ) : (
                    <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                      {automations.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setAutomationId(a.id)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                            automationId === a.id
                              ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                              : "border-border/70 hover:bg-muted/50"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{a.name}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {a.triggerType} ·{" "}
                              {a.published ? "Active" : "Paused"}
                            </p>
                          </div>
                          {automationId === a.id && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Success Notification Message</Label>
                  <Input
                    value={triggerToast}
                    onChange={(e) => setTriggerToast(e.target.value)}
                    placeholder="Action triggered!"
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onSave({
                  label: btnLabel,
                  href: btnHref,
                  triggerAction,
                  automationId:
                    triggerAction === "automation" ? automationId : undefined,
                  triggerToast:
                    triggerAction === "automation" ? triggerToast : undefined,
                });
                toast.success("Button action updated");
                setOpen(false);
              }}
            >
              Save Action
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

type QuickModalRequest = {
  element: EditorElement;
  mode: Exclude<QuickModalMode, null>;
};

const quickModalListeners = new Set<(req: QuickModalRequest) => void>();

export function openElementQuickModal(
  element: EditorElement,
  mode: Exclude<QuickModalMode, null>
) {
  quickModalListeners.forEach((fn) => fn({ element, mode }));
}

export default function ElementContextMenu({ element, children }: Props) {
  const { state, dispatch } = useEditor();
  const isEdit = !state.editor.liveMode && !state.editor.previewMode;

  if (!isEdit || element.type === "__body") {
    return <>{children}</>;
  }

  const openModal = (mode: QuickModalMode) => {
    if (!mode) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
    openElementQuickModal(element, mode);
  };

  const applyTextPreset = (
    label: string,
    stylesPatch: React.CSSProperties
  ) => {
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...element,
          styles: {
            ...element.styles,
            ...stylesPatch,
          },
        },
      },
    });
    toast.success(`Styled as ${label}`);
  };

  const applyAutoLayoutPreset = (mode: "stack-v" | "stack-h" | "grid") => {
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...element,
          autoLayout: {
            enabled: true,
            mode,
            gap: element.autoLayout?.gap ?? 20,
            columnsDesktop: mode === "grid" ? 3 : undefined,
            columnsTablet: mode === "grid" ? 2 : undefined,
            columnsMobile: mode === "grid" ? 1 : undefined,
            alignItems: mode === "stack-h" ? "center" : "stretch",
            justifyContent: "flex-start",
            autoStackOnMobile: true,
            fluidPadding: true,
          },
        },
      },
    });
    toast.success(
      mode === "stack-v"
        ? "Switched to Vertical Stack"
        : mode === "stack-h"
          ? "Switched to Responsive Row"
          : "Switched to Responsive Grid"
    );
  };

  const quickInsertInside = (
    type: "heading" | "text" | "button" | "image"
  ) => {
    const created = createElementByType(type);
    if (!created) return;
    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: element.id,
        elementDetails: created,
      },
    });
    toast.success(`Added ${created.name}`);
  };

  const isContainerType =
    element.type === "container" ||
    element.type === "section" ||
    element.type === "2Col" ||
    element.type === "3Col";

  const isInteractiveBlock =
    element.type === "navbar" ||
    element.type === "pricing" ||
    element.type === "faq" ||
    element.type === "testimonials" ||
    element.type === "stats" ||
    element.type === "countdown" ||
    element.type === "tabs";

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-60 border-border/80 bg-card/95 backdrop-blur-md">
          {/* ELEMENT-SPECIFIC QUICK ACTIONS */}
          <ContextMenuLabel className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            <span className="truncate">{element.name}</span>
            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] text-primary">
              {element.type}
            </span>
          </ContextMenuLabel>

          {element.type === "link" && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("button-trigger")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <Zap className="h-3.5 w-3.5" />
                Set Click Action / Trigger…
              </ContextMenuItem>
              <ContextMenuItem
                onSelect={() => openModal("button-trigger")}
                className="gap-2 text-xs"
              >
                <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                Edit Label & Destination…
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}

          {element.type === "image" && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("image-picker")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Change Image / Media Gallery…
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}

          {element.type === "text" && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("text-edit")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <Type className="h-3.5 w-3.5" />
                Edit Text Content…
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger className="gap-2 text-xs">
                  <Heading1 className="h-3.5 w-3.5 text-muted-foreground" />
                  Typography Preset
                </ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-44 border-border/80 bg-card/95 backdrop-blur-md">
                  <ContextMenuItem
                    onSelect={() =>
                      applyTextPreset("Heading H1", {
                        fontSize: "42px",
                        fontWeight: "700",
                        lineHeight: "1.12",
                        letterSpacing: "-0.025em",
                      })
                    }
                    className="gap-2 text-xs"
                  >
                    <Heading1 className="h-3.5 w-3.5 text-muted-foreground" />
                    Heading (H1)
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() =>
                      applyTextPreset("Subheading H2", {
                        fontSize: "28px",
                        fontWeight: "600",
                        lineHeight: "1.2",
                        letterSpacing: "-0.015em",
                      })
                    }
                    className="gap-2 text-xs"
                  >
                    <Heading2 className="h-3.5 w-3.5 text-muted-foreground" />
                    Subheading (H2)
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() =>
                      applyTextPreset("Body Paragraph", {
                        fontSize: "16px",
                        fontWeight: "400",
                        lineHeight: "1.6",
                        letterSpacing: "0em",
                      })
                    }
                    className="gap-2 text-xs"
                  >
                    <Pilcrow className="h-3.5 w-3.5 text-muted-foreground" />
                    Body Paragraph
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
            </>
          )}

          {(element.type === "video" || element.type === "embed") && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("media-url")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <Video className="h-3.5 w-3.5" />
                Change {element.type === "video" ? "Video" : "Embed"} URL…
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}

          {element.type === "contactForm" && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("form-config")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <FormInput className="h-3.5 w-3.5" />
                Configure Form Title & Fields…
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}

          {isInteractiveBlock && (
            <>
              <ContextMenuItem
                onSelect={() => openModal("section-content")}
                className="gap-2 text-xs font-medium text-emerald-400 focus:text-emerald-300"
              >
                <Type className="h-3.5 w-3.5" />
                Edit {element.type === "navbar" ? "Brand Name" : "Section Heading"}…
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}

          {isContainerType && (
            <>
              <ContextMenuSub>
                <ContextMenuSubTrigger className="gap-2 text-xs font-medium text-emerald-400">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Responsive Auto Layout
                </ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-48 border-border/80 bg-card/95 backdrop-blur-md">
                  <ContextMenuItem
                    onSelect={() => applyAutoLayoutPreset("stack-v")}
                    className="gap-2 text-xs"
                  >
                    <Rows3 className="h-3.5 w-3.5 text-muted-foreground" />
                    Vertical Stack
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => applyAutoLayoutPreset("stack-h")}
                    className="gap-2 text-xs"
                  >
                    <Columns2 className="h-3.5 w-3.5 text-muted-foreground" />
                    Horizontal Row (Auto-stack)
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => applyAutoLayoutPreset("grid")}
                    className="gap-2 text-xs"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
                    Responsive 3-Col Grid
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>

              <ContextMenuSub>
                <ContextMenuSubTrigger className="gap-2 text-xs">
                  <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                  Add Element Inside
                </ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-44 border-border/80 bg-card/95 backdrop-blur-md">
                  <ContextMenuItem
                    onSelect={() => quickInsertInside("heading")}
                    className="gap-2 text-xs"
                  >
                    <Heading1 className="h-3.5 w-3.5 text-muted-foreground" />
                    Heading
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => quickInsertInside("text")}
                    className="gap-2 text-xs"
                  >
                    <Pilcrow className="h-3.5 w-3.5 text-muted-foreground" />
                    Paragraph
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => quickInsertInside("button")}
                    className="gap-2 text-xs"
                  >
                    <Zap className="h-3.5 w-3.5 text-muted-foreground" />
                    Button
                  </ContextMenuItem>
                  <ContextMenuItem
                    onSelect={() => quickInsertInside("image")}
                    className="gap-2 text-xs"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    Image
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
            </>
          )}

          {/* GENERAL LAYER ACTIONS */}
          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "DUPLICATE_ELEMENT",
                payload: { elementId: element.id },
              })
            }
            className="gap-2 text-xs"
          >
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            Duplicate
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuItem
            onSelect={() => {
              dispatch({
                type: "COPY_STYLES",
                payload: {
                  styles: getEffectiveStyles(element, state.editor.device),
                },
              });
              toast.success("Copied styles");
            }}
            className="gap-2 text-xs"
          >
            <Paintbrush className="h-3.5 w-3.5 text-muted-foreground" />
            Copy styles
            <ContextMenuShortcut>⌘⌥C</ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuItem
            disabled={!state.editor.clipboardStyles}
            onSelect={() => {
              dispatch({
                type: "PASTE_STYLES",
                payload: { elementId: element.id },
              });
              toast.success("Pasted styles");
            }}
            className="gap-2 text-xs"
          >
            <ClipboardPaste className="h-3.5 w-3.5 text-muted-foreground" />
            Paste styles
            <ContextMenuShortcut>⌘⌥V</ContextMenuShortcut>
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "WRAP_IN_CONTAINER",
                payload: { elementId: element.id },
              })
            }
            className="gap-2 text-xs"
          >
            <Box className="h-3.5 w-3.5 text-muted-foreground" />
            Wrap in Stack
          </ContextMenuItem>

          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "MOVE_ELEMENT",
                payload: { elementId: element.id, direction: "up" },
              })
            }
            className="gap-2 text-xs"
          >
            <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
            Move up
          </ContextMenuItem>

          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "MOVE_ELEMENT",
                payload: { elementId: element.id, direction: "down" },
              })
            }
            className="gap-2 text-xs"
          >
            <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
            Move down
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "UPDATE_ELEMENT",
                payload: {
                  elementDetails: { ...element, locked: !element.locked },
                },
              })
            }
            className="gap-2 text-xs"
          >
            {element.locked ? (
              <>
                <Unlock className="h-3.5 w-3.5 text-muted-foreground" />
                Unlock layer
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                Lock layer
              </>
            )}
          </ContextMenuItem>

          <ContextMenuItem
            onSelect={() =>
              dispatch({
                type: "UPDATE_ELEMENT",
                payload: {
                  elementDetails: { ...element, hidden: !element.hidden },
                },
              })
            }
            className="gap-2 text-xs"
          >
            {element.hidden ? (
              <>
                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                Show layer
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                Hide layer
              </>
            )}
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem
            disabled={Boolean(element.locked)}
            onSelect={() =>
              dispatch({
                type: "DELETE_ELEMENT",
                payload: { elementDetails: element },
              })
            }
            className="gap-2 text-xs text-rose-400 focus:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </>
  );
}

/**
 * Single studio-level modal host for all ElementContextMenu dialogs.
 * Mounted once in FunnelEditor so canvas nodes mount zero hidden Dialog trees.
 */
export function ElementContextModalHost() {
  const { dispatch, subAccountId, funnelId } = useEditor();
  const [active, setActive] = useState<QuickModalRequest | null>(null);
  const modal = active?.mode ?? null;
  const element = active?.element ?? null;
  const setModal = (next: QuickModalMode) => {
    if (!next) setActive(null);
  };

  // Button trigger state
  const [btnLabel, setBtnLabel] = useState("");
  const [triggerAction, setTriggerAction] = useState<
    "link" | "scroll" | "automation"
  >("link");
  const [btnHref, setBtnHref] = useState("");
  const [automationId, setAutomationId] = useState("");
  const [triggerToast, setTriggerToast] = useState("");
  const [automations, setAutomations] = useState<AutomationSummary[]>([]);
  const [funnelPages, setFunnelPages] = useState<FunnelPageItem[]>([]);
  const [loadingTriggerData, setLoadingTriggerData] = useState(false);

  // Image picker state
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  // Text edit state
  const [textDraft, setTextDraft] = useState("");

  // Video / embed URL state
  const [mediaUrlDraft, setMediaUrlDraft] = useState("");

  // Form config state
  const [formTitle, setFormTitle] = useState("");
  const [formButton, setFormButton] = useState("");
  const [showPhone, setShowPhone] = useState(false);
  const [showCompany, setShowCompany] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  // Interactive section heading state
  const [sectionHeading, setSectionHeading] = useState("");
  const [sectionSubheading, setSectionSubheading] = useState("");

  useEffect(() => {
    const handler = (req: QuickModalRequest) => {
      const el = req.element;
      const contentObj = !Array.isArray(el.content) ? el.content : {};
      if (req.mode === "button-trigger") {
        setBtnLabel(contentObj.innerText || el.name || "Button");
        setTriggerAction(contentObj.triggerAction || "link");
        setBtnHref(contentObj.href || "#");
        setAutomationId(contentObj.automationId || "");
        setTriggerToast(contentObj.triggerToast || "Workflow triggered!");
      } else if (req.mode === "image-picker") {
        setImageUrl(contentObj.src || "");
        setImageAlt(contentObj.alt || "");
      } else if (req.mode === "text-edit") {
        setTextDraft(contentObj.innerText || "");
      } else if (req.mode === "media-url") {
        setMediaUrlDraft(
          el.type === "embed" ? contentObj.embedUrl || "" : contentObj.src || ""
        );
      } else if (req.mode === "form-config") {
        setFormTitle(contentObj.formTitle || "Get in touch");
        setFormButton(contentObj.formButton || "Submit");
        setShowPhone(Boolean(contentObj.showPhone));
        setShowCompany(Boolean(contentObj.showCompany));
        setShowMessage(Boolean(contentObj.showMessage));
      } else if (req.mode === "section-content") {
        setSectionHeading(
          el.type === "navbar"
            ? contentObj.brandName || "Brand"
            : contentObj.heading || ""
        );
        setSectionSubheading(contentObj.subheading || "");
      }
      setActive(req);
    };
    quickModalListeners.add(handler);
    return () => {
      quickModalListeners.delete(handler);
    };
  }, []);

  useEffect(() => {
    if (modal === "image-picker" && subAccountId) {
      setLoadingMedia(true);
      getMedia(subAccountId)
        .then((res) => {
          setMediaFiles(
            (res?.Media || []).map((m) => ({
              id: m.id,
              name: m.name,
              link: m.link,
            }))
          );
        })
        .catch(() => {})
        .finally(() => setLoadingMedia(false));
    }

    if (modal === "button-trigger") {
      setLoadingTriggerData(true);
      Promise.all([
        subAccountId ? getSubaccountAutomations(subAccountId) : Promise.resolve([]),
        funnelId ? getFunnel(funnelId) : Promise.resolve(null),
      ])
        .then(([autos, funnel]) => {
          setAutomations(
            (autos || []).map((a) => ({
              id: a.id,
              name: a.name,
              triggerType: a.triggerType,
              published: a.published,
            }))
          );
          setFunnelPages(
            (funnel?.FunnelPages || []).map((p) => ({
              id: p.id,
              name: p.name,
              pathName: p.pathName,
            }))
          );
        })
        .catch(() => {})
        .finally(() => setLoadingTriggerData(false));
    }
  }, [modal, subAccountId, funnelId]);

  if (!element || !modal) return null;

  const updateContent = (patch: Record<string, unknown>) => {
    if (Array.isArray(element.content)) return;
    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...element,
          content: {
            ...element.content,
            ...patch,
          },
        },
      },
    });
  };

  return (
    <>
      {/* 1. BUTTON ACTION & TRIGGER MODAL */}
      <Dialog
        open={modal === "button-trigger"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-emerald-500" />
              Button Action & Trigger
            </DialogTitle>
            <DialogDescription className="text-xs">
              Choose what happens when a visitor clicks this button.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Button Label</Label>
              <Input
                value={btnLabel}
                onChange={(e) => setBtnLabel(e.target.value)}
                placeholder="Get Started"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">On Click Action</Label>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border/80 bg-muted/40 p-1">
                {(
                  [
                    { id: "link", label: "Open Link" },
                    { id: "scroll", label: "Scroll To" },
                    { id: "automation", label: "Automation" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTriggerAction(tab.id)}
                    className={cn(
                      "rounded-md py-1.5 text-xs font-medium transition-colors",
                      triggerAction === tab.id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {triggerAction === "link" && (
              <div className="space-y-2.5">
                <div className="space-y-1.5">
                  <Label className="text-xs">Destination URL or Path</Label>
                  <Input
                    value={btnHref}
                    onChange={(e) => setBtnHref(e.target.value)}
                    placeholder="https://... or /checkout"
                    className="h-9 font-mono text-xs"
                  />
                </div>
                {funnelPages.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">
                      Or jump to a funnel step:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {funnelPages.map((p) => {
                        const target = p.pathName ? `/${p.pathName}` : "/";
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setBtnHref(target)}
                            className={cn(
                              "rounded-md border px-2 py-1 text-[11px] transition-colors",
                              btnHref === target
                                ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                                : "border-border/70 hover:border-foreground/30"
                            )}
                          >
                            {p.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {triggerAction === "scroll" && (
              <div className="space-y-1.5">
                <Label className="text-xs">Section Anchor ID</Label>
                <Input
                  value={btnHref}
                  onChange={(e) => setBtnHref(e.target.value)}
                  placeholder="#pricing"
                  className="h-9 font-mono text-xs"
                />
                <p className="text-[11px] text-muted-foreground">
                  Smoothly scrolls to the matching section on the page.
                </p>
              </div>
            )}

            {triggerAction === "automation" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Select Workflow to Trigger</Label>
                  {loadingTriggerData ? (
                    <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Loading workspace automations…
                    </div>
                  ) : automations.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border/80 p-3 text-xs text-muted-foreground">
                      No automations found in this sub-account yet. Create one in
                      the Automations Hub first.
                    </p>
                  ) : (
                    <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                      {automations.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setAutomationId(a.id)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                            automationId === a.id
                              ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                              : "border-border/70 hover:bg-muted/50"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium">{a.name}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {a.triggerType} ·{" "}
                              {a.published ? "Active" : "Paused"}
                            </p>
                          </div>
                          {automationId === a.id && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Success Notification Message</Label>
                  <Input
                    value={triggerToast}
                    onChange={(e) => setTriggerToast(e.target.value)}
                    placeholder="Action triggered!"
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent({
                  innerText: btnLabel,
                  triggerAction,
                  href: btnHref,
                  automationId:
                    triggerAction === "automation" ? automationId : undefined,
                  triggerToast:
                    triggerAction === "automation" ? triggerToast : undefined,
                });
                toast.success("Button action updated");
                setModal(null);
              }}
            >
              Save Action
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. IMAGE URL + MEDIA GALLERY MODAL */}
      <Dialog
        open={modal === "image-picker"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <ImageIcon className="h-4 w-4 text-emerald-500" />
              Change Image
            </DialogTitle>
            <DialogDescription className="text-xs">
              Paste any image URL or pick one from your Media Gallery.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Image URL</Label>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="h-9 font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Alt Text</Label>
              <Input
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Describe this image for accessibility"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Media Gallery</Label>
              {loadingMedia ? (
                <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading uploaded media…
                </div>
              ) : mediaFiles.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border/80 p-4 text-center text-xs text-muted-foreground">
                  No images in your Media Gallery yet. Upload files in the Media
                  tab or paste an image URL above.
                </div>
              ) : (
                <div className="grid max-h-48 grid-cols-3 gap-2 overflow-y-auto pr-1">
                  {mediaFiles.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => {
                        setImageUrl(file.link);
                        if (!imageAlt) setImageAlt(file.name);
                      }}
                      className={cn(
                        "group relative overflow-hidden rounded-lg border bg-muted/40 aspect-video transition-all",
                        imageUrl === file.link
                          ? "border-emerald-500 ring-2 ring-emerald-500/40"
                          : "border-border/70 hover:border-foreground/40"
                      )}
                    >
                      <img
                        src={file.link}
                        alt={file.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 truncate bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                        {file.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent({ src: imageUrl, alt: imageAlt });
                toast.success("Image updated");
                setModal(null);
              }}
            >
              Apply Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. TEXT CONTENT MODAL */}
      <Dialog
        open={modal === "text-edit"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Type className="h-4 w-4 text-emerald-500" />
              Edit Text
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Textarea
              rows={4}
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              placeholder="Enter text..."
              className="text-sm"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent({ innerText: textDraft, html: undefined });
                toast.success("Text updated");
                setModal(null);
              }}
            >
              Save Text
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 4. VIDEO / EMBED URL MODAL */}
      <Dialog
        open={modal === "media-url"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Video className="h-4 w-4 text-emerald-500" />
              Change {element.type === "video" ? "Video" : "Embed"} URL
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs">
              {element.type === "video"
                ? "YouTube / Vimeo Embed URL"
                : "Iframe Embed URL"}
            </Label>
            <Input
              value={mediaUrlDraft}
              onChange={(e) => setMediaUrlDraft(e.target.value)}
              placeholder="https://www.youtube.com/embed/..."
              className="h-9 font-mono text-xs"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent(
                  element.type === "embed"
                    ? { embedUrl: mediaUrlDraft }
                    : { src: mediaUrlDraft }
                );
                toast.success("URL updated");
                setModal(null);
              }}
            >
              Save URL
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 5. CONTACT FORM CONFIG MODAL */}
      <Dialog
        open={modal === "form-config"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <FormInput className="h-4 w-4 text-emerald-500" />
              Configure Contact Form
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Form Title</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Submit Button Label</Label>
              <Input
                value={formButton}
                onChange={(e) => setFormButton(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-2 rounded-lg border border-border/70 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">
                Optional Fields
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs">Phone number</span>
                <Switch checked={showPhone} onCheckedChange={setShowPhone} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Company name</span>
                <Switch
                  checked={showCompany}
                  onCheckedChange={setShowCompany}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Message box</span>
                <Switch
                  checked={showMessage}
                  onCheckedChange={setShowMessage}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent({
                  formTitle,
                  formButton,
                  showPhone,
                  showCompany,
                  showMessage,
                });
                toast.success("Form updated");
                setModal(null);
              }}
            >
              Save Form
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 6. INTERACTIVE SECTION CONTENT MODAL */}
      <Dialog
        open={modal === "section-content"}
        onOpenChange={(open) => !open && setModal(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Type className="h-4 w-4 text-emerald-500" />
              Edit {element.type === "navbar" ? "Navbar Brand" : "Section Heading"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">
                {element.type === "navbar" ? "Brand Name" : "Heading"}
              </Label>
              <Input
                value={sectionHeading}
                onChange={(e) => setSectionHeading(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            {element.type !== "navbar" && element.type !== "stats" && (
              <div className="space-y-1.5">
                <Label className="text-xs">Subheading</Label>
                <Input
                  value={sectionSubheading}
                  onChange={(e) => setSectionSubheading(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateContent(
                  element.type === "navbar"
                    ? { brandName: sectionHeading }
                    : {
                        heading: sectionHeading,
                        subheading: sectionSubheading,
                      }
                );
                toast.success("Section updated");
                setModal(null);
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
