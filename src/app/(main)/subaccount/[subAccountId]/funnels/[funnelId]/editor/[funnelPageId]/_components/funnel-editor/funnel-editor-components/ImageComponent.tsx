/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import { type EditorElement, useEditor } from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import ElementToolbar from "./ElementToolbar";

interface EditorImageProps {
  element: EditorElement;
}

const ImageComponent: React.FC<EditorImageProps> = ({ element }) => {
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
        "relative overflow-hidden transition-all duration-150",
        isEdit && "cursor-pointer hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
      )}
    >
      <ElementToolbar element={element} />

      {!Array.isArray(element.content) && element.content.src && (
        <img
          src={element.content.src}
          alt={element.content.alt || "Visual"}
          className="h-full w-full object-cover"
          style={{
            borderRadius: element.styles.borderRadius,
          }}
        />
      )}
    </div>
  );
};

export default ImageComponent;
