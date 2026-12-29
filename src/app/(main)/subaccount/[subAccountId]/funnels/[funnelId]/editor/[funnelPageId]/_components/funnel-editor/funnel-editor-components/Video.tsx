/* eslint-disable @next/next/no-img-element */
"use client";

import { EditorElement, useEditor } from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { Play, Video as VideoIcon } from "lucide-react";
import React from "react";
import ElementToolbar from "./ElementToolbar";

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
    <div
      style={element.styles}
      onClick={handleClick}
      className={cn(
        "relative flex w-full items-center justify-center transition-all duration-150",
        isEdit && "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
      )}
    >
      <ElementToolbar element={element} />

      {isEdit ? (
        <div
          className="relative flex w-full max-w-[640px] aspect-video items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-sm"
          style={{
            width: element.styles.width || undefined,
            height: element.styles.height || undefined,
          }}
        >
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
              {src || "Set embed URL in Inspector"}
            </span>
          </div>
        </div>
      ) : (
        !Array.isArray(element.content) && (
          <iframe
            width={element.styles.width || "560"}
            height={element.styles.height || "315"}
            src={src}
            title="Video player"
            className="max-w-full rounded-xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        )
      )}
    </div>
  );
};

export default VideoComponent;
