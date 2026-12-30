"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Columns2,
  Columns3,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Heading1,
  HelpCircle,
  ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Lock,
  Mail,
  Minus,
  MousePointerClick,
  Plus,
  Search,
  Sparkles,
  Square,
  Trash2,
  Type,
  Unlock,
  Video,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  EditorBtns,
  EditorElement,
  useEditor,
} from "@/providers/editor/editor-provider";
import {
  PREBUILT_BLOCKS,
  PrebuiltBlockId,
  createElementByType,
} from "@/lib/editor-blocks";
import { getMedia } from "@/lib/queries";
import { GetMediaFiles } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TabId = "blocks" | "elements" | "layers" | "media";

type Props = {
  subAccountId: string;
  className?: string;
};

const ELEMENTS_LIST: {
  id: EditorBtns | "heading" | "button";
  label: string;
  group: "Basic" | "Conversion" | "Layout";
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "heading", label: "Heading", group: "Basic", icon: Heading1 },
  { id: "text", label: "Paragraph", group: "Basic", icon: Type },
  { id: "button", label: "Button", group: "Basic", icon: MousePointerClick },
  { id: "link", label: "Text Link", group: "Basic", icon: Link2 },
  { id: "image", label: "Image", group: "Basic", icon: ImageIcon },
  { id: "video", label: "Video", group: "Basic", icon: Video },
  { id: "icon", label: "Icon", group: "Basic", icon: Sparkles },
  { id: "divider", label: "Divider", group: "Basic", icon: Minus },
  { id: "contactForm", label: "Lead Form", group: "Conversion", icon: Mail },
  {
    id: "paymentForm",
    label: "Stripe Checkout",
    group: "Conversion",
    icon: CreditCard,
  },
  { id: "faq", label: "FAQ Accordion", group: "Conversion", icon: HelpCircle },
  { id: "countdown", label: "Countdown", group: "Conversion", icon: Clock },
  { id: "embed", label: "Custom Embed", group: "Conversion", icon: Code2 },
  { id: "container", label: "Stack", group: "Layout", icon: Square },
  { id: "2Col", label: "2 Columns", group: "Layout", icon: Columns2 },
  { id: "3Col", label: "3 Columns", group: "Layout", icon: Columns3 },
];

export default function StudioLeftPanel({ subAccountId, className }: Props) {
  const { state, dispatch } = useEditor();
  const [tab, setTab] = useState<TabId>("blocks");
  const [previewBlockId, setPreviewBlockId] = useState<PrebuiltBlockId | null>(
    "hero"
  );
  const [mediaData, setMediaData] = useState<GetMediaFiles>(null);
  const [layerQuery, setLayerQuery] = useState("");

  useEffect(() => {
    if (tab === "media" && !mediaData) {
      getMedia(subAccountId).then((res) => setMediaData(res));
    }
  }, [tab, subAccountId, mediaData]);

  if (state.editor.previewMode) return null;

  // Smart target: if selected element is a container, insert into it; otherwise append to __body
  const getTargetContainerId = () => {
    const sel = state.editor.selectedElement;
    if (sel?.id && Array.isArray(sel.content)) {
      return sel.id;
    }
    return "__body";
  };

  const handleInsertElement = (type: EditorBtns | "heading" | "button") => {
    const node = createElementByType(type);
    if (!node) return;
    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: getTargetContainerId(),
        elementDetails: node,
      },
    });
  };

  const handleInsertMedia = (url: string) => {
    const sel = state.editor.selectedElement;
    if (sel?.type === "image" && !Array.isArray(sel.content)) {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: {
          elementDetails: {
            ...sel,
            content: { ...sel.content, src: url },
          },
        },
      });
      toast.success("Updated selected image");
      return;
    }

    const node = createElementByType("image", url);
    if (!node) return;
    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: getTargetContainerId(),
        elementDetails: node,
      },
    });
    toast.success("Added image to canvas");
  };

  return (
    <aside
      className={cn(
        "hidden md:flex w-[272px] shrink-0 flex-col border-r border-border/80 bg-background select-none",
        className
      )}
    >
      {/* Segmented Tabs */}
      <div className="border-b border-border/70 p-2">
        <div className="grid grid-cols-4 rounded-lg border border-border/80 bg-card p-0.5">
          {(
            [
              { id: "blocks", label: "Blocks", icon: LayoutTemplate },
              { id: "elements", label: "Add", icon: Plus },
              { id: "layers", label: "Layers", icon: Layers },
              { id: "media", label: "Media", icon: ImageIcon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon
                  className={cn("h-3.5 w-3.5", active && "text-primary")}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === "blocks" && (
          <div className="space-y-4">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Click any section to preview it, then drag and drop it onto the
              canvas.
            </p>
            {(["Sections", "Interactive", "Conversion"] as const).map((cat) => (
              <div key={cat} className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/80">
                  {cat}
                </p>
                <div className="space-y-2">
                  {PREBUILT_BLOCKS.filter((b) => b.category === cat).map(
                    (block) => {
                      const isPreviewOpen = previewBlockId === block.id;
                      return (
                        <div
                          key={block.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("prebuiltBlock", block.id);
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() =>
                            setPreviewBlockId(isPreviewOpen ? null : block.id)
                          }
                          className={cn(
                            "group cursor-grab active:cursor-grabbing rounded-xl border p-3 transition-all duration-150",
                            isPreviewOpen
                              ? "border-primary/60 bg-card shadow-sm"
                              : "border-border/70 bg-card/70 hover:border-border hover:bg-card"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 group-hover:text-muted-foreground" />
                              <span className="truncate text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                                {block.name}
                              </span>
                            </div>
                            <Eye
                              className={cn(
                                "h-3.5 w-3.5 shrink-0 transition-colors",
                                isPreviewOpen
                                  ? "text-primary"
                                  : "text-muted-foreground/50 group-hover:text-muted-foreground"
                              )}
                            />
                          </div>
                          <p className="mt-1 pl-5 text-[11px] leading-snug text-muted-foreground">
                            {block.description}
                          </p>

                          <AnimatePresence initial={false}>
                            {isPreviewOpen && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.18, ease: "easeOut" }}
                                className="overflow-hidden"
                              >
                                <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
                                  <BlockThumbnail id={block.id} />
                                  <p className="text-center font-mono text-[10px] text-primary">
                                    Drag onto canvas to place
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "elements" && (
          <div className="space-y-4">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Click to insert into the selected section, or drag onto any
              container.
            </p>
            {(["Basic", "Conversion", "Layout"] as const).map((group) => (
              <div key={group} className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/80">
                  {group}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ELEMENTS_LIST.filter((el) => el.group === group).map(
                    (item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              "componentType",
                              String(item.id)
                            );
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => handleInsertElement(item.id)}
                          className="group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-card/70 p-3 text-center transition-all duration-150 hover:border-primary/50 hover:bg-card active:scale-[0.97]"
                        >
                          <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                          <span className="text-[11px] font-medium text-foreground">
                            {item.label}
                          </span>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "layers" && (
          <div className="space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
              <input
                value={layerQuery}
                onChange={(e) => setLayerQuery(e.target.value)}
                placeholder="Filter layers…"
                className="h-7 w-full rounded-lg border border-border/70 bg-card pl-7 pr-2 text-[11px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-0.5">
              {state.editor.elements.map((el) => (
                <LayerNode
                  key={el.id}
                  element={el}
                  depth={0}
                  query={layerQuery}
                />
              ))}
            </div>
          </div>
        )}

        {tab === "media" && (
          <div className="space-y-3">
            <p className="text-[11px] text-muted-foreground">
              Click any image to add it to the page or replace the selected
              image.
            </p>
            {mediaData?.Media && mediaData.Media.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {mediaData.Media.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleInsertMedia(file.link)}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-border/70 bg-card transition-all hover:border-primary/60"
                  >
                    <Image
                      src={file.link}
                      alt={file.name}
                      fill
                      sizes="120px"
                      className="object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border/70 py-10 text-center text-xs text-muted-foreground">
                No media files uploaded yet.
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function LayerNode({
  element,
  depth,
  query,
}: {
  element: EditorElement;
  depth: number;
  query: string;
}) {
  const { state, dispatch } = useEditor();
  const [expanded, setExpanded] = useState(true);
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(element.name || String(element.type));

  const hasChildren =
    Array.isArray(element.content) && element.content.length > 0;
  const isSelected = state.editor.selectedElement.id === element.id;

  const matchesQuery =
    !query.trim() ||
    (element.name || String(element.type))
      .toLowerCase()
      .includes(query.trim().toLowerCase());

  const commitRename = () => {
    setRenaming(false);
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== element.name) {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: { elementDetails: { ...element, name: trimmed } },
      });
    }
  };

  return (
    <div>
      {matchesQuery && (
        <div
          draggable={element.type !== "__body" && !element.locked}
          onDragStart={(e) => {
            if (element.type === "__body" || element.locked) return;
            e.stopPropagation();
            e.dataTransfer.setData("moveNodeId", element.id);
            e.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(e) => {
            if (Array.isArray(element.content)) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onDrop={(e) => {
            const movedId = e.dataTransfer.getData("moveNodeId");
            if (!movedId || movedId === element.id) return;
            if (!Array.isArray(element.content)) return;
            e.preventDefault();
            e.stopPropagation();
            dispatch({
              type: "MOVE_NODE",
              payload: {
                nodeId: movedId,
                targetContainerId: element.id,
                targetIndex: element.content.length,
              },
            });
          }}
          onClick={() =>
            dispatch({
              type: "CHANGE_CLICKED_ELEMENT",
              payload: { elementDetails: element },
            })
          }
          onDoubleClick={(e) => {
            if (element.type === "__body") return;
            e.stopPropagation();
            setDraftName(element.name || String(element.type));
            setRenaming(true);
          }}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          className={cn(
            "group flex cursor-pointer items-center justify-between rounded-lg py-1.5 pr-1.5 text-xs transition-colors",
            isSelected
              ? "bg-primary/15 text-primary font-medium"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
            element.hidden && "opacity-45"
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((prev) => !prev);
                }}
                className="flex h-4 w-4 items-center justify-center"
              >
                {expanded ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
              </button>
            ) : (
              <FileText className="h-3 w-3 shrink-0 opacity-60" />
            )}
            {renaming ? (
              <input
                autoFocus
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitRename();
                  if (e.key === "Escape") setRenaming(false);
                }}
                onClick={(e) => e.stopPropagation()}
                className="h-5 w-full rounded border border-primary bg-background px-1 text-[11px] text-foreground focus:outline-none"
              />
            ) : (
              <span className="truncate">{element.name || element.type}</span>
            )}
          </div>

          {element.type !== "__body" && (
            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({
                    type: "UPDATE_ELEMENT",
                    payload: {
                      elementDetails: { ...element, locked: !element.locked },
                    },
                  });
                }}
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded hover:bg-muted",
                  element.locked && "opacity-100 text-amber-400"
                )}
                title={element.locked ? "Unlock" : "Lock"}
              >
                {element.locked ? (
                  <Lock className="h-2.5 w-2.5" />
                ) : (
                  <Unlock className="h-2.5 w-2.5" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({
                    type: "UPDATE_ELEMENT",
                    payload: {
                      elementDetails: { ...element, hidden: !element.hidden },
                    },
                  });
                }}
                className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted"
                title={element.hidden ? "Show" : "Hide"}
              >
                {element.hidden ? (
                  <EyeOff className="h-2.5 w-2.5" />
                ) : (
                  <Eye className="h-2.5 w-2.5" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({
                    type: "DELETE_ELEMENT",
                    payload: { elementDetails: element },
                  });
                }}
                className="flex h-5 w-5 items-center justify-center rounded hover:text-destructive"
                aria-label="Delete layer"
              >
                <Trash2 className="h-2.5 w-2.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {hasChildren &&
        expanded &&
        (element.content as EditorElement[]).map((child) => (
          <LayerNode
            key={child.id}
            element={child}
            depth={depth + 1}
            query={query}
          />
        ))}
    </div>
  );
}

function BlockThumbnail({ id }: { id: PrebuiltBlockId }) {
  switch (id) {
    case "hero":
      return (
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-center space-y-1.5">
          <div className="mx-auto h-2 w-3/4 rounded bg-zinc-200" />
          <div className="mx-auto h-1.5 w-1/2 rounded bg-zinc-600" />
          <div className="mx-auto mt-2 h-4 w-16 rounded bg-emerald-500" />
        </div>
      );
    case "features":
      return (
        <div className="rounded-lg border border-zinc-200 bg-white p-2.5 space-y-2">
          <div className="mx-auto h-1.5 w-1/2 rounded bg-zinc-800" />
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded bg-zinc-100 p-1.5 space-y-1"
              >
                <div className="h-1.5 w-3/4 rounded bg-zinc-700" />
                <div className="h-1 w-full rounded bg-zinc-400" />
              </div>
            ))}
          </div>
        </div>
      );
    case "split":
      return (
        <div className="grid grid-cols-2 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5">
          <div className="space-y-1.5">
            <div className="h-2 w-4/5 rounded bg-zinc-800" />
            <div className="h-1.5 w-full rounded bg-zinc-400" />
            <div className="h-1.5 w-1/2 rounded bg-emerald-500" />
          </div>
          <div className="h-12 rounded-md bg-zinc-300" />
        </div>
      );
    case "lead-capture":
      return (
        <div className="rounded-lg border border-zinc-200 bg-zinc-100 p-2.5">
          <div className="mx-auto max-w-[140px] rounded-md border border-zinc-200 bg-white p-2 space-y-1.5">
            <div className="h-1.5 w-2/3 rounded bg-zinc-800" />
            <div className="h-3 w-full rounded border border-zinc-200 bg-zinc-50" />
            <div className="h-3 w-full rounded border border-zinc-200 bg-zinc-50" />
            <div className="h-3.5 w-full rounded bg-emerald-500" />
          </div>
        </div>
      );
    case "checkout":
      return (
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200 bg-white p-2.5">
          <div className="space-y-1.5">
            <div className="h-2 w-2/3 rounded bg-zinc-800" />
            <div className="h-3 w-1/2 rounded bg-emerald-500/30" />
            <div className="h-1.5 w-full rounded bg-zinc-300" />
          </div>
          <div className="rounded border border-zinc-200 bg-zinc-50 p-1.5 space-y-1">
            <div className="h-2.5 w-full rounded bg-white border border-zinc-200" />
            <div className="h-3 w-full rounded bg-zinc-900" />
          </div>
        </div>
      );
    case "cta-banner":
      return (
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-center space-y-1.5">
          <div className="mx-auto h-2 w-2/3 rounded bg-zinc-100" />
          <div className="mx-auto h-4 w-14 rounded bg-emerald-500" />
        </div>
      );
    case "footer":
      return (
        <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5">
          <div className="h-1.5 w-20 rounded bg-zinc-500" />
          <div className="h-1.5 w-10 rounded bg-emerald-500" />
        </div>
      );
    case "navbar":
      return (
        <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
          <div className="h-2 w-12 rounded bg-zinc-200" />
          <div className="flex gap-1.5">
            <div className="h-1.5 w-6 rounded bg-zinc-600" />
            <div className="h-1.5 w-6 rounded bg-zinc-600" />
            <div className="h-3 w-10 rounded bg-emerald-500" />
          </div>
        </div>
      );
    case "pricing":
      return (
        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-200 bg-white p-2">
          <div className="h-12 rounded bg-zinc-100 p-1.5" />
          <div className="h-12 rounded bg-zinc-950 p-1.5 border border-emerald-500" />
          <div className="h-12 rounded bg-zinc-100 p-1.5" />
        </div>
      );
    case "faq":
      return (
        <div className="space-y-1 rounded-lg border border-zinc-200 bg-white p-2">
          <div className="h-2.5 w-full rounded bg-zinc-100" />
          <div className="h-2.5 w-full rounded bg-zinc-100" />
          <div className="h-2.5 w-full rounded bg-zinc-100" />
        </div>
      );
    case "testimonials":
      return (
        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-200 bg-white p-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded bg-zinc-100 p-1.5 space-y-1">
              <div className="h-1 w-6 rounded bg-amber-400" />
              <div className="h-2 w-full rounded bg-zinc-300" />
            </div>
          ))}
        </div>
      );
    case "stats":
      return (
        <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-1 text-center">
              <div className="mx-auto h-2 w-7 rounded bg-emerald-400" />
              <div className="mx-auto h-1 w-6 rounded bg-zinc-600" />
            </div>
          ))}
        </div>
      );
    case "countdown":
      return (
        <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-7 rounded border border-zinc-800 bg-zinc-900" />
          ))}
        </div>
      );
    case "tabs":
      return (
        <div className="space-y-1.5 rounded-lg border border-zinc-200 bg-white p-2">
          <div className="flex justify-center gap-1">
            <div className="h-2.5 w-10 rounded-full bg-zinc-950" />
            <div className="h-2.5 w-10 rounded-full bg-zinc-200" />
          </div>
          <div className="h-8 w-full rounded bg-zinc-100" />
        </div>
      );
    case "embed":
      return (
        <div className="flex h-12 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50">
          <div className="h-2 w-16 rounded bg-emerald-500/50" />
        </div>
      );
  }
}
