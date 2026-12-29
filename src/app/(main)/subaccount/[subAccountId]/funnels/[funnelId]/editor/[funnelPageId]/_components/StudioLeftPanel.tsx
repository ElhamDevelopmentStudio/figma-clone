"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronRight,
  Columns2,
  Columns3,
  CreditCard,
  FileText,
  Heading1,
  ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Mail,
  MousePointerClick,
  Plus,
  Square,
  Trash2,
  Type,
  Video,
} from "lucide-react";
import {
  EditorBtns,
  EditorElement,
  useEditor,
} from "@/providers/editor/editor-provider";
import {
  PREBUILT_BLOCKS,
  PrebuiltBlockMeta,
  createElementByType,
} from "@/lib/editor-blocks";
import { getMedia } from "@/lib/queries";
import { GetMediaFiles } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TabId = "blocks" | "elements" | "layers" | "media";

type Props = {
  subAccountId: string;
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
  { id: "contactForm", label: "Lead Form", group: "Conversion", icon: Mail },
  {
    id: "paymentForm",
    label: "Stripe Checkout",
    group: "Conversion",
    icon: CreditCard,
  },
  { id: "container", label: "Stack", group: "Layout", icon: Square },
  { id: "2Col", label: "2 Columns", group: "Layout", icon: Columns2 },
  { id: "3Col", label: "3 Columns", group: "Layout", icon: Columns3 },
];

export default function StudioLeftPanel({ subAccountId }: Props) {
  const { state, dispatch } = useEditor();
  const [tab, setTab] = useState<TabId>("blocks");
  const [mediaData, setMediaData] = useState<GetMediaFiles>(null);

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

  const handleInsertBlock = (block: PrebuiltBlockMeta) => {
    const node = block.create();
    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: "__body",
        elementDetails: node,
      },
    });
    toast.success(`Added ${block.name}`);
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
    <aside className="hidden md:flex w-[272px] shrink-0 flex-col border-r border-border/80 bg-background select-none">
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
              Click or drag any ready-made section to add it to your page.
            </p>
            {(["Sections", "Conversion"] as const).map((cat) => (
              <div key={cat} className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/80">
                  {cat}
                </p>
                <div className="space-y-2">
                  {PREBUILT_BLOCKS.filter((b) => b.category === cat).map(
                    (block) => (
                      <div
                        key={block.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("prebuiltBlock", block.id);
                          e.dataTransfer.effectAllowed = "copy";
                        }}
                        onClick={() => handleInsertBlock(block)}
                        className="group cursor-pointer rounded-xl border border-border/70 bg-card/70 p-3 transition-all duration-150 hover:border-primary/50 hover:bg-card active:scale-[0.98]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                            {block.name}
                          </span>
                          <Plus className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:rotate-90 group-hover:text-primary" />
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                          {block.description}
                        </p>
                      </div>
                    )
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
          <div className="space-y-1">
            {state.editor.elements.map((el) => (
              <LayerNode key={el.id} element={el} depth={0} />
            ))}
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
}: {
  element: EditorElement;
  depth: number;
}) {
  const { state, dispatch } = useEditor();
  const [expanded, setExpanded] = useState(true);
  const hasChildren =
    Array.isArray(element.content) && element.content.length > 0;
  const isSelected = state.editor.selectedElement.id === element.id;

  return (
    <div>
      <div
        onClick={() =>
          dispatch({
            type: "CHANGE_CLICKED_ELEMENT",
            payload: { elementDetails: element },
          })
        }
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={cn(
          "group flex cursor-pointer items-center justify-between rounded-lg py-1.5 pr-2 text-xs transition-colors",
          isSelected
            ? "bg-primary/15 text-primary font-medium"
            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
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
          <span className="truncate">{element.name || element.type}</span>
        </div>

        {element.type !== "__body" && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dispatch({
                type: "DELETE_ELEMENT",
                payload: { elementDetails: element },
              });
            }}
            className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
            aria-label="Delete layer"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>

      {hasChildren &&
        expanded &&
        (element.content as EditorElement[]).map((child) => (
          <LayerNode key={child.id} element={child} depth={depth + 1} />
        ))}
    </div>
  );
}
