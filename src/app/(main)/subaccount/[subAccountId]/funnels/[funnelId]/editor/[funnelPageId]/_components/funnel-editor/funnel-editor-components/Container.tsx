"use client";

import React, { useState } from "react";
import { EditorBtns } from "@/lib/constants";
import {
  PREBUILT_BLOCKS,
  PrebuiltBlockId,
  createElementByType,
} from "@/lib/editor-blocks";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import Recursive from "./Recursive";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

type Props = { element: EditorElement };

function DropSlot({
  containerId,
  index,
  orientation = "horizontal",
}: {
  containerId: string;
  index: number;
  orientation?: "horizontal" | "vertical";
}) {
  const { dispatch } = useEditor();
  const [over, setOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);

    const moveNodeId = e.dataTransfer.getData("moveNodeId");
    if (moveNodeId) {
      dispatch({
        type: "MOVE_NODE",
        payload: {
          nodeId: moveNodeId,
          targetContainerId: containerId,
          targetIndex: index,
        },
      });
      return;
    }

    const blockId = e.dataTransfer.getData("prebuiltBlock") as PrebuiltBlockId;
    if (blockId) {
      const block = PREBUILT_BLOCKS.find((b) => b.id === blockId);
      if (block) {
        dispatch({
          type: "INSERT_ELEMENT_AT",
          payload: {
            containerId,
            index,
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
      type: "INSERT_ELEMENT_AT",
      payload: {
        containerId,
        index,
        elementDetails: created,
      },
    });
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!over) setOver(true);
      }}
      onDragLeave={(e) => {
        e.stopPropagation();
        setOver(false);
      }}
      onDrop={handleDrop}
      className={cn(
        "relative z-20 transition-all duration-150",
        orientation === "horizontal"
          ? over
            ? "my-1.5 h-3 w-full"
            : "h-1.5 w-full -my-0.5"
          : over
            ? "mx-1.5 w-3 self-stretch"
            : "w-1.5 self-stretch -mx-0.5"
      )}
    >
      {over && (
        <div
          className={cn(
            "absolute bg-primary shadow-[0_0_10px_rgba(16,185,129,0.85)] rounded-full",
            orientation === "horizontal"
              ? "inset-x-0 top-1/2 h-[2.5px] -translate-y-1/2"
              : "inset-y-0 left-1/2 w-[2.5px] -translate-x-1/2"
          )}
        >
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-2 py-0.5 font-mono text-[9px] font-semibold text-zinc-950 whitespace-nowrap shadow">
            Drop here
          </span>
        </div>
      )}
    </div>
  );
}

const Container = ({ element }: Props) => {
  const { id, content, type } = element;
  const { dispatch, state } = useEditor();
  const [isDragOver, setIsDragOver] = useState(false);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected =
    isEdit && state.editor.selectedElement.id === id && type !== "__body";
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;

  const handleOnDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const moveNodeId = e.dataTransfer.getData("moveNodeId");
    if (moveNodeId) {
      dispatch({
        type: "MOVE_NODE",
        payload: {
          nodeId: moveNodeId,
          targetContainerId: id,
          targetIndex: Array.isArray(content) ? content.length : 0,
        },
      });
      return;
    }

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

  const isRowLayout =
    effectiveStyles?.flexDirection === "row" ||
    ((type === "2Col" || type === "3Col") &&
      effectiveStyles?.flexDirection !== "column" &&
      !(isEdit && state.editor.device === "Mobile"));

  const children = Array.isArray(content) ? content : [];

  return (
    <ElementContextMenu element={element}>
      <div
        data-el={id}
        style={effectiveStyles}
        draggable={isEdit && type !== "__body" && !element.locked}
        onDragStart={(e) => {
          if (!isEdit || type === "__body" || element.locked) return;
          e.stopPropagation();
          e.dataTransfer.setData("moveNodeId", id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onDrop={handleOnDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        className={cn(
          "relative transition-all duration-150",
          type === "__body" && "min-h-full w-full overflow-x-hidden",
          type !== "__body" && "min-w-0 max-w-full",
          (type === "container" || type === "section") && "w-full max-w-full",
          (type === "2Col" || type === "3Col") &&
            (isEdit
              ? state.editor.device === "Mobile"
                ? "flex w-full flex-col"
                : "flex w-full flex-row"
              : "flex w-full flex-col md:flex-row"),
          isEdit &&
            type !== "__body" &&
            "hover:ring-1 hover:ring-primary/45",
          isEdit &&
            state.editor.wireframeMode &&
            type !== "__body" &&
            "outline outline-1 outline-dashed outline-sky-500/45",
          isSelected && "ring-2 ring-primary ring-offset-0",
          isDragOver && isEdit && "ring-2 ring-primary bg-primary/[0.06]",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        {isEdit && children.length > 0 && (
          <DropSlot
            containerId={id}
            index={0}
            orientation={isRowLayout ? "vertical" : "horizontal"}
          />
        )}

        {children.map((childElement, idx) => (
          <React.Fragment key={childElement.id}>
            <Recursive element={childElement} />
            {isEdit && (
              <DropSlot
                containerId={id}
                index={idx + 1}
                orientation={isRowLayout ? "vertical" : "horizontal"}
              />
            )}
          </React.Fragment>
        ))}

        {isEmptyContainer && (
          <div className="flex min-h-[64px] w-full items-center justify-center rounded-lg border border-dashed border-zinc-300/80 px-4 py-5 text-[11px] font-medium text-zinc-400">
            Drop an element here
          </div>
        )}
      </div>
    </ElementContextMenu>
  );
};

export default Container;
