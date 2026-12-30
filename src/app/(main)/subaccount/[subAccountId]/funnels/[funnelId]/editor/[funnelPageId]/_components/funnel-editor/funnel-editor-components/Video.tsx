/* eslint-disable @next/next/no-img-element */
"use client";

import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { Play, Video as VideoIcon } from "lucide-react";
import React from "react";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

interface EditorVideoProps {
  element: EditorElement;
}

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

const VideoComponent: React.FC<EditorVideoProps> = ({ element }) => {
  const { state: editorState, dispatch } = useEditor();
  const { editor } = editorState;

  const isEdit = !editor.liveMode && !editor.previewMode;
  const isSelected = isEdit && editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(editor.device)
  );
  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, editor.device)
    : element.styles;
  const src = !Array.isArray(element.content) ? element.content.src : "";
  const ytId = getYouTubeId(src);

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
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
          "relative flex w-full min-w-0 max-w-full items-center justify-center transition-all duration-150",
          isEdit && "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
          isSelected && "ring-2 ring-primary",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        {isEdit ? (
          <div className="relative flex w-full max-w-[640px] aspect-video items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-sm">
            {ytId ? (
              <img
                src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                alt="Video thumbnail"
                className="h-full w-full object-cover opacity-75"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-zinc-400">
                <VideoIcon className="h-8 w-8" />
                <span className="text-xs">Video Embed</span>
              </div>
            )}

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-zinc-950 shadow-lg">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </div>
              <span className="max-w-[85%] truncate rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-sm">
                {src || "Right-click to set video URL"}
              </span>
            </div>
          </div>
        ) : (
          !Array.isArray(element.content) && (
            <iframe
              src={src}
              title="Video player"
              className="aspect-video w-full max-w-[640px] rounded-xl"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )
        )}
      </div>
    </ElementContextMenu>
  );
};

export default VideoComponent;
