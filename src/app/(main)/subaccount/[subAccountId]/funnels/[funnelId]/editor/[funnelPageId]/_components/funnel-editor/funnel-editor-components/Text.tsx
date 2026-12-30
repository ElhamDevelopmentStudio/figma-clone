"use client";

import React, { useEffect, useState } from "react";
import { useEditor as useTiptapEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import LinkExt from "@tiptap/extension-link";
import {
  Bold,
  Check,
  Italic,
  Link2,
  Strikethrough,
  Underline as UnderlineIcon,
  X,
} from "lucide-react";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

type Props = {
  element: EditorElement;
};

const QUICK_COLORS = ["#09090b", "#ffffff", "#10b981", "#3b82f6", "#f59e0b", "#ef4444"];

/**
 * Mounted ONLY while the user is actively rich-text editing a single text node.
 * Idle text nodes render zero TipTap / ProseMirror instances.
 */
function LazyRichTextEditor({
  initialHtml,
  onCommit,
}: {
  initialHtml: string;
  onCommit: (html: string, plain: string) => void;
}) {
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState("https://");
  const mountedAtRef = React.useRef(Date.now());
  const linkPopoverRef = React.useRef(false);
  linkPopoverRef.current = linkPopoverOpen;

  const tiptap = useTiptapEditor({
    immediatelyRender: true,
    autofocus: "end",
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        orderedList: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Underline,
      TextStyle,
      Color,
      LinkExt.configure({
        openOnClick: false,
        HTMLAttributes: { class: "underline text-emerald-500" },
      }),
    ],
    content: initialHtml,
    editable: true,
    onBlur: ({ editor }) => {
      if (linkPopoverRef.current) return;
      if (Date.now() - mountedAtRef.current < 350) return;
      onCommit(sanitizeHtml(editor.getHTML()), editor.getText());
    },
  });

  const openLinkPopover = () => {
    if (!tiptap) return;
    setLinkDraft(tiptap.getAttributes("link").href || "https://");
    setLinkPopoverOpen(true);
  };

  const applyLink = () => {
    if (!tiptap) return;
    const trimmed = linkDraft.trim();
    if (!trimmed) {
      tiptap.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      tiptap
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: sanitizeUrl(trimmed) })
        .run();
    }
    setLinkPopoverOpen(false);
  };

  return (
    <>
      {tiptap && (
        <div
          onMouseDown={(e) => {
            if (!(e.target instanceof HTMLInputElement)) {
              e.preventDefault();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-11 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-border bg-zinc-950/95 px-1.5 py-1 text-zinc-100 shadow-xl backdrop-blur-md"
        >
          {linkPopoverOpen ? (
            <div className="flex items-center gap-1 px-1">
              <input
                type="url"
                value={linkDraft}
                onChange={(e) => setLinkDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyLink();
                  } else if (e.key === "Escape") {
                    setLinkPopoverOpen(false);
                  }
                }}
                placeholder="https://example.com"
                aria-label="Link URL"
                autoFocus
                className="h-6 w-44 rounded bg-zinc-900 px-2 text-xs text-zinc-100 outline-none ring-1 ring-zinc-700 focus:ring-primary"
              />
              <button
                type="button"
                aria-label="Apply link"
                onClick={applyLink}
                className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Cancel link"
                onClick={() => setLinkPopoverOpen(false)}
                className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-zinc-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                aria-label="Bold"
                onClick={() => tiptap.chain().focus().toggleBold().run()}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs transition-colors hover:bg-zinc-800",
                  tiptap.isActive("bold") && "bg-primary/20 text-primary"
                )}
                title="Bold"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Italic"
                onClick={() => tiptap.chain().focus().toggleItalic().run()}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs transition-colors hover:bg-zinc-800",
                  tiptap.isActive("italic") && "bg-primary/20 text-primary"
                )}
                title="Italic"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Underline"
                onClick={() => tiptap.chain().focus().toggleUnderline().run()}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs transition-colors hover:bg-zinc-800",
                  tiptap.isActive("underline") && "bg-primary/20 text-primary"
                )}
                title="Underline"
              >
                <UnderlineIcon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Strikethrough"
                onClick={() => tiptap.chain().focus().toggleStrike().run()}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs transition-colors hover:bg-zinc-800",
                  tiptap.isActive("strike") && "bg-primary/20 text-primary"
                )}
                title="Strikethrough"
              >
                <Strikethrough className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Add Link"
                onClick={openLinkPopover}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded text-xs transition-colors hover:bg-zinc-800",
                  tiptap.isActive("link") && "bg-primary/20 text-primary"
                )}
                title="Add Link"
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-zinc-800" />

              {QUICK_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Set color ${hex}`}
                  onClick={() => tiptap.chain().focus().setColor(hex).run()}
                  style={{ backgroundColor: hex }}
                  className="h-4 w-4 rounded-full border border-zinc-700 transition-transform hover:scale-110"
                  title={`Color ${hex}`}
                />
              ))}
            </>
          )}
        </div>
      )}
      <div className="[&_.ProseMirror]:outline-none [&_.ProseMirror_p]:m-0">
        <EditorContent editor={tiptap} />
      </div>
    </>
  );
}

const TextComponent = React.memo(({ element }: Props) => {
  const { dispatch, state } = useEditor();
  const [isEditingRich, setIsEditingRich] = useState(false);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;
  const isMultiSelected =
    isEdit && state.editor.selectedIds.includes(element.id);
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;

  const initialHtml = !Array.isArray(element.content)
    ? sanitizeHtml(
        element.content.html || element.content.innerText || "Click to edit text"
      )
    : "";

  useEffect(() => {
    if (
      isEditingRich &&
      state.editor.selectedElement.id &&
      state.editor.selectedElement.id !== element.id
    ) {
      setIsEditingRich(false);
    }
  }, [state.editor.selectedElement.id, element.id, isEditingRich]);

  if (!isEdit && element.hidden) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    if (e.shiftKey) {
      if (
        state.editor.selectedElement.id &&
        state.editor.selectedElement.id !== element.id &&
        !state.editor.selectedIds.includes(state.editor.selectedElement.id)
      ) {
        dispatch({
          type: "TOGGLE_MULTI_SELECT",
          payload: { elementId: state.editor.selectedElement.id },
        });
      }
      dispatch({
        type: "TOGGLE_MULTI_SELECT",
        payload: { elementId: element.id },
      });
      return;
    }
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
    if (e.detail >= 2 && !element.locked) {
      setIsEditingRich(true);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit || element.locked) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
    setIsEditingRich(true);
  };

  const handleCommit = (html: string, plain: string) => {
    setIsEditingRich(false);
    if (Array.isArray(element.content)) return;
    if (html !== element.content.html || plain !== element.content.innerText) {
      dispatch({
        type: "UPDATE_ELEMENT",
        payload: {
          elementDetails: {
            ...element,
            content: {
              ...element.content,
              html,
              innerText: plain,
            },
          },
        },
      });
    }
  };

  const anchorId = !Array.isArray(element.content)
    ? (element.content as any).anchorId
    : undefined;

  return (
    <ElementContextMenu element={element}>
      <div
        id={anchorId || undefined}
        data-el={element.id}
        data-rich-editing={isEditingRich ? "true" : "false"}
        style={effectiveStyles}
        draggable={isEdit && !isEditingRich && !element.locked}
        onDragStart={(e) => {
          if (!isEdit || isEditingRich || element.locked) return;
          e.stopPropagation();
          e.dataTransfer.setData("moveNodeId", element.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        className={cn(
          "relative max-w-full transition-all duration-150",
          isEdit && "cursor-pointer hover:ring-1 hover:ring-primary/45 rounded",
          isEdit &&
            state.editor.wireframeMode &&
            "outline outline-1 outline-dashed outline-sky-500/40",
          isSelected && "ring-2 ring-primary rounded",
          isMultiSelected && "ring-2 ring-emerald-400 ring-offset-1 rounded",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        {isEdit && isEditingRich && !element.locked ? (
          <LazyRichTextEditor
            initialHtml={initialHtml}
            onCommit={handleCommit}
          />
        ) : (
          <div
            onDoubleClick={handleDoubleClick}
            className="[&_p]:m-0"
            dangerouslySetInnerHTML={{ __html: initialHtml }}
          />
        )}
      </div>
    </ElementContextMenu>
  );
});

TextComponent.displayName = "TextComponent";

export default TextComponent;
