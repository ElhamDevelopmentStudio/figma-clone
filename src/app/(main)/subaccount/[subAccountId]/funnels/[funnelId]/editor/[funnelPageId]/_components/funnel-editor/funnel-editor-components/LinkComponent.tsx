"use client";

import React from "react";
import Link from "next/link";
import {
  type EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { formatTextOnKeyboard } from "@/lib/editor/utils";
import { cn } from "@/lib/utils";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

interface EditorLinkProps {
  element: EditorElement;
}

const LinkComponent: React.FC<EditorLinkProps> = ({ element }) => {
  const { dispatch, state } = useEditor();
  const { editor } = state;

  const isEdit = !editor.liveMode && !editor.previewMode;
  const isSelected = isEdit && editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(editor.device)
  );

  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, editor.device)
    : element.styles;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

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
        onClick={handleClick}
        className={cn(
          "relative transition-all duration-150",
          isEdit && "cursor-pointer hover:ring-1 hover:ring-primary/45",
          isEdit && editor.wireframeMode && "outline outline-1 outline-dashed outline-sky-500/40",
          isSelected && "ring-2 ring-primary",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        {!Array.isArray(element.content) && !isEdit && (
          <Link href={element.content.href || "#"}>
            {element.content.innerText}
          </Link>
        )}

        {isEdit && (
          <span
            contentEditable={!element.locked}
            suppressContentEditableWarning
            className="outline-none"
            onKeyDown={(e) => formatTextOnKeyboard(e, editor, dispatch)}
            onBlur={(e) => {
              const spanElement = e.target as HTMLSpanElement;
              dispatch({
                type: "UPDATE_ELEMENT",
                payload: {
                  elementDetails: {
                    ...element,
                    content: {
                      ...(!Array.isArray(element.content)
                        ? element.content
                        : {}),
                      innerText: spanElement.innerText,
                    },
                  },
                },
              });
            }}
          >
            {!Array.isArray(element.content) && element.content.innerText}
          </span>
        )}
      </div>
    </ElementContextMenu>
  );
};

export default LinkComponent;
