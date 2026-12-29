"use client";

import React from "react";
import type { EditorElement } from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { formatTextOnKeyboard } from "@/lib/editor/utils";
import { useEditor } from "@/providers/editor/editor-provider";
import ElementToolbar from "./ElementToolbar";

interface EditorTextProps {
  element: EditorElement;
}

const EditorText: React.FC<EditorTextProps> = ({ element }) => {
  const { dispatch, state } = useEditor();
  const { editor } = state;

  const isEdit = !editor.liveMode && !editor.previewMode;
  const isSelected = isEdit && editor.selectedElement.id === element.id;

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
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
        isEdit && "cursor-text rounded hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
      )}
    >
      <ElementToolbar element={element} />
      <span
        contentEditable={isEdit}
        suppressContentEditableWarning
        className="block w-full outline-none"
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
    </div>
  );
};

export default EditorText;
