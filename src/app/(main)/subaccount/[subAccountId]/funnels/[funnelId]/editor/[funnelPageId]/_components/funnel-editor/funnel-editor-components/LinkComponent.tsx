"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { toast } from "sonner";
import {
  type EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

interface EditorLinkProps {
  element: EditorElement;
}

const LinkComponent: React.FC<EditorLinkProps> = ({ element }) => {
  const { dispatch, state } = useEditor();
  const { editor } = state;
  const [firing, setFiring] = useState(false);

  const isEdit = !editor.liveMode && !editor.previewMode;
  const isSelected = isEdit && editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(editor.device)
  );

  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, editor.device)
    : element.styles;

  const contentObj = !Array.isArray(element.content) ? element.content : {};
  const triggerAction = contentObj.triggerAction || "link";

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  const handleLiveTrigger = async (e: React.MouseEvent) => {
    if (triggerAction === "scroll" && contentObj.href?.startsWith("#")) {
      e.preventDefault();
      const target = document.querySelector(contentObj.href);
      target?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (triggerAction === "automation" && contentObj.automationId) {
      e.preventDefault();
      if (firing) return;
      setFiring(true);
      try {
        const res = await fetch(
          `/api/automations/webhook/${contentObj.automationId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event: "button.clicked",
              buttonLabel: contentObj.innerText || element.name,
              elementId: element.id,
              funnelPageId: editor.funnelPageId,
            }),
          }
        );
        if (!res.ok) throw new Error("Automation failed");
        toast.success(contentObj.triggerToast || "Action triggered!");
      } catch {
        toast.error("Could not trigger automation");
      } finally {
        setFiring(false);
      }
    }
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

        {!Array.isArray(element.content) &&
          !isEdit &&
          (triggerAction === "automation" ? (
            <button
              type="button"
              onClick={handleLiveTrigger}
              disabled={firing}
              className="inline-flex items-center gap-1.5"
            >
              {firing ? "Running…" : element.content.innerText}
            </button>
          ) : (
            <Link
              href={element.content.href || "#"}
              onClick={handleLiveTrigger}
            >
              {element.content.innerText}
            </Link>
          ))}

        {isEdit && (
          <span className="inline-flex items-center gap-1.5">
            {triggerAction === "automation" && contentObj.automationId && (
              <Zap
                className="h-3 w-3 shrink-0 text-emerald-400"
                aria-label="Automation trigger active"
              />
            )}
            <span
              contentEditable={!element.locked}
              suppressContentEditableWarning
              className="outline-none"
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
          </span>
        )}
      </div>
    </ElementContextMenu>
  );
};

export default LinkComponent;
