"use client";

import React, { useState } from "react";
import { EditorBtns } from "@/lib/constants";
import {
  PREBUILT_BLOCKS,
  PrebuiltBlockId,
  createElementByType,
} from "@/lib/editor-blocks";
import { EditorElement, useEditor } from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import Recursive from "./Recursive";
import ElementToolbar from "./ElementToolbar";

type Props = { element: EditorElement };

const Container = ({ element }: Props) => {
  const { id, content, styles, type } = element;
  const { dispatch, state } = useEditor();
  const [isDragOver, setIsDragOver] = useState(false);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected =
    isEdit && state.editor.selectedElement.id === id && type !== "__body";

  const handleOnDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const blockId = e.dataTransfer.getData("prebuiltBlock") as PrebuiltBlockId;
    if (blockId) {
      const block = PREBUILT_BLOCKS.find((b) => b.id === blockId);
      if (block) {
        dispatch({
          type: "ADD_ELEMENT",
          payload: {
            containerId: id,
            elementDetails: block.create(),
          },
        });
      }
      return;
    }

    const componentType = e.dataTransfer.getData("componentType") as
      | EditorBtns
      | "heading"
      | "button";
    if (!componentType) return;

    const created = createElementByType(componentType);
    if (!created) return;

    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: id,
        elementDetails: created,
      },
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  const isEmptyContainer =
    isEdit &&
    type !== "__body" &&
    Array.isArray(content) &&
    content.length === 0;

  return (
    <div
      style={styles}
      onDrop={handleOnDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={cn(
        "relative transition-all duration-150",
        type === "__body" && "min-h-full w-full",
        (type === "container" || type === "section") && "w-full max-w-full",
        type === "2Col" && "flex w-full flex-col md:flex-row",
        type === "3Col" && "flex w-full flex-col md:flex-row",
        isEdit &&
          type !== "__body" &&
          "hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary ring-offset-0",
        isDragOver &&
          isEdit &&
          "ring-2 ring-primary bg-primary/[0.06]"
      )}
    >
      <ElementToolbar element={element} />

      {Array.isArray(content) &&
        content.map((childElement) => (
          <Recursive key={childElement.id} element={childElement} />
        ))}

      {isEmptyContainer && (
        <div className="flex min-h-[64px] w-full items-center justify-center rounded-lg border border-dashed border-zinc-300/80 px-4 py-5 text-[11px] font-medium text-zinc-400">
          Drop an element here
        </div>
      )}
    </div>
  );
};

export default Container;
