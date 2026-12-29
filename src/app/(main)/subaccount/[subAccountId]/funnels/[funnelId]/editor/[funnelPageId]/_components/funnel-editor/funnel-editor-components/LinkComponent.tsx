"use client";

import React from "react";
import Link from "next/link";
import { type EditorElement, useEditor } from "@/providers/editor/editor-provider";
import { formatTextOnKeyboard } from "@/lib/editor/utils";
import { cn } from "@/lib/utils";
import ElementToolbar from "./ElementToolbar";

interface EditorLinkProps {
  element: EditorElement;
}

const LinkComponent: React.FC<EditorLinkProps> = ({ element }) => {
  const { dispatch, state } = useEditor();
  const { editor } = state;

  const isEdit = !editor.liveMode && !editor.previewMode;
  const isSelected = isEdit && editor.selectedElement.id === element.id;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  return (
    <div
      style={element.styles}
      onClick={handleClick}
      className={cn(
        "relative transition-all duration-150",
        isEdit && "cursor-pointer hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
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
          contentEditable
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
                    ...(!Array.isArray(element.content) ? element.content : {}),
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
  );
};

export default LinkComponent;
