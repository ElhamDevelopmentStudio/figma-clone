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
  Italic,
  Link2,
  Strikethrough,
  Underline as UnderlineIcon,
} from "lucide-react";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

type Props = {
  element: EditorElement;
};

const QUICK_COLORS = ["#09090b", "#ffffff", "#10b981", "#3b82f6", "#f59e0b", "#ef4444"];

const TextComponent = ({ element }: Props) => {
  const { dispatch, state } = useEditor();
  const [isEditingRich, setIsEditingRich] = useState(false);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;

  const initialHtml = !Array.isArray(element.content)
    ? element.content.html || element.content.innerText || "Click to edit text"
    : "";

  const tiptap = useTiptapEditor({
    immediatelyRender: false,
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
    editable: isEdit && isEditingRich && !element.locked,
    onBlur: ({ editor }) => {
      if (Array.isArray(element.content)) return;
      const html = editor.getHTML();
      const plain = editor.getText();
      setIsEditingRich(false);
      if (
        html !== element.content.html ||
        plain !== element.content.innerText
      ) {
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
    },
  });

  // Sync external updates (undo/redo) back into Tiptap when not actively typing
  useEffect(() => {
    if (!tiptap || isEditingRich) return;
    if (tiptap.getHTML() !== initialHtml && tiptap.getText() !== initialHtml) {
      tiptap.commands.setContent(initialHtml, { emitUpdate: false });
    }
  }, [tiptap, initialHtml, isEditingRich]);

  useEffect(() => {
    if (!tiptap) return;
    tiptap.setEditable(isEdit && isEditingRich && !element.locked);
    if (isEdit && isEditingRich && !element.locked) {
      tiptap.commands.focus("end");
    }
  }, [tiptap, isEdit, isEditingRich, element.locked]);

  useEffect(() => {
    if (!isSelected && isEditingRich) {
      setIsEditingRich(false);
    }
  }, [isSelected, isEditingRich]);

  if (!isEdit && element.hidden) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit || element.locked) return;
    setIsEditingRich(true);
  };

  const handleSetLink = () => {
    if (!tiptap) return;
    const prev = tiptap.getAttributes("link").href || "https://";
    const url = window.prompt("Enter link URL:", prev);
    if (url === null) return;
    if (url === "") {
      tiptap.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    tiptap
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  };

  return (
    <ElementContextMenu element={element}>
      <div
        data-el={element.id}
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
          isEdit && state.editor.wireframeMode && "outline outline-1 outline-dashed outline-sky-500/40",
          isSelected && "ring-2 ring-primary rounded",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        {/* Floating Tiptap Rich-Text Formatting Bar when actively editing */}
        {isEdit && isEditingRich && tiptap && (
          <div
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => e.stopPropagation()}
            className="absolute -top-10 left-1/2 z-50 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-border bg-zinc-950/95 px-1.5 py-1 text-zinc-100 shadow-xl backdrop-blur-md"
          >
            <button
              type="button"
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
              onClick={handleSetLink}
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
                onClick={() => tiptap.chain().focus().setColor(hex).run()}
                style={{ backgroundColor: hex }}
                className="h-4 w-4 rounded-full border border-zinc-700 transition-transform hover:scale-110"
                title={`Color ${hex}`}
              />
            ))}
          </div>
        )}

        {isEdit ? (
          <div className="[&_.ProseMirror]:outline-none [&_.ProseMirror_p]:m-0">
            <EditorContent editor={tiptap} />
          </div>
        ) : (
          <div
            className="[&_p]:m-0"
            dangerouslySetInnerHTML={{ __html: initialHtml }}
          />
        )}
      </div>
    </ElementContextMenu>
  );
};

export default TextComponent;
