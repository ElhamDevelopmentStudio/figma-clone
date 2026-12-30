"use client";

import React from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import {
  ArrowDown,
  ArrowUp,
  Box,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Paintbrush,
  Trash2,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";

type Props = {
  element: EditorElement;
  children: React.ReactNode;
};

export default function ElementContextMenu({ element, children }: Props) {
  const { state, dispatch } = useEditor();
  const isEdit = !state.editor.liveMode && !state.editor.previewMode;

  if (!isEdit || element.type === "__body") {
    return <>{children}</>;
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-52 border-border/80 bg-card/95 backdrop-blur-md">
        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "DUPLICATE_ELEMENT",
              payload: { elementId: element.id },
            })
          }
          className="gap-2 text-xs"
        >
          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
          Duplicate
          <ContextMenuShortcut>⌘D</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => {
            dispatch({
              type: "COPY_STYLES",
              payload: {
                styles: getEffectiveStyles(element, state.editor.device),
              },
            });
            toast.success("Copied styles");
          }}
          className="gap-2 text-xs"
        >
          <Paintbrush className="h-3.5 w-3.5 text-muted-foreground" />
          Copy styles
          <ContextMenuShortcut>⌘⌥C</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuItem
          disabled={!state.editor.clipboardStyles}
          onClick={() => {
            dispatch({
              type: "PASTE_STYLES",
              payload: { elementId: element.id },
            });
            toast.success("Pasted styles");
          }}
          className="gap-2 text-xs"
        >
          <ClipboardPaste className="h-3.5 w-3.5 text-muted-foreground" />
          Paste styles
          <ContextMenuShortcut>⌘⌥V</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "WRAP_IN_CONTAINER",
              payload: { elementId: element.id },
            })
          }
          className="gap-2 text-xs"
        >
          <Box className="h-3.5 w-3.5 text-muted-foreground" />
          Wrap in Stack
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "MOVE_ELEMENT",
              payload: { elementId: element.id, direction: "up" },
            })
          }
          className="gap-2 text-xs"
        >
          <ArrowUp className="h-3.5 w-3.5 text-muted-foreground" />
          Move up
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "MOVE_ELEMENT",
              payload: { elementId: element.id, direction: "down" },
            })
          }
          className="gap-2 text-xs"
        >
          <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
          Move down
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "UPDATE_ELEMENT",
              payload: {
                elementDetails: { ...element, locked: !element.locked },
              },
            })
          }
          className="gap-2 text-xs"
        >
          {element.locked ? (
            <>
              <Unlock className="h-3.5 w-3.5 text-muted-foreground" />
              Unlock layer
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
              Lock layer
            </>
          )}
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() =>
            dispatch({
              type: "UPDATE_ELEMENT",
              payload: {
                elementDetails: { ...element, hidden: !element.hidden },
              },
            })
          }
          className="gap-2 text-xs"
        >
          {element.hidden ? (
            <>
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
              Show layer
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
              Hide layer
            </>
          )}
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          disabled={Boolean(element.locked)}
          onClick={() =>
            dispatch({
              type: "DELETE_ELEMENT",
              payload: { elementDetails: element },
            })
          }
          className="gap-2 text-xs text-rose-400 focus:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
          <ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
