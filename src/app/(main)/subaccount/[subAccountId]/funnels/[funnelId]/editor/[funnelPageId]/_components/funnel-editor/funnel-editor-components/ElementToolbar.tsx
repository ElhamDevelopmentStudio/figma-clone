"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { EditorElement, useEditor } from "@/providers/editor/editor-provider";

type Props = {
  element: EditorElement;
};

export default function ElementToolbar({ element }: Props) {
  const { state, dispatch } = useEditor();

  const isSelected =
    state.editor.selectedElement.id === element.id &&
    !state.editor.liveMode &&
    !state.editor.previewMode &&
    element.type !== "__body";

  if (!isSelected) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      onClick={(e) => e.stopPropagation()}
      className="absolute -top-8 left-0 z-40 flex items-center gap-0.5 rounded-lg border border-primary/40 bg-zinc-950/95 px-1.5 py-1 text-zinc-100 shadow-lg backdrop-blur-md"
    >
      <span className="px-1.5 font-mono text-[10px] font-medium text-primary">
        {element.name || element.type}
      </span>
      <span className="mx-0.5 h-3 w-px bg-zinc-800" />
      <button
        type="button"
        title="Move up"
        onClick={() =>
          dispatch({
            type: "MOVE_ELEMENT",
            payload: { elementId: element.id, direction: "up" },
          })
        }
        className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
      >
        <ArrowUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        title="Move down"
        onClick={() =>
          dispatch({
            type: "MOVE_ELEMENT",
            payload: { elementId: element.id, direction: "down" },
          })
        }
        className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
      >
        <ArrowDown className="h-3 w-3" />
      </button>
      <button
        type="button"
        title="Duplicate (⌘D)"
        onClick={() =>
          dispatch({
            type: "DUPLICATE_ELEMENT",
            payload: { elementId: element.id },
          })
        }
        className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
      >
        <Copy className="h-3 w-3" />
      </button>
      <button
        type="button"
        title="Delete (⌫)"
        onClick={() =>
          dispatch({
            type: "DELETE_ELEMENT",
            payload: { elementDetails: element },
          })
        }
        className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-rose-500/20 hover:text-rose-400"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </motion.div>
  );
}
