"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Draggable } from "react-beautiful-dnd";
import { GripVertical } from "lucide-react";
import { type FunnelPage } from "@prisma/client";
import { cn } from "@/lib/utils";

interface FunnelStepCardProps {
  funnelPage: FunnelPage;
  index: number;
  activePage: boolean;
}

const FunnelStepCard: React.FC<FunnelStepCardProps> = ({
  activePage,
  funnelPage,
  index,
}) => {
  const portal =
    typeof document !== "undefined"
      ? document.getElementById("blur-page")
      : null;

  const stepNumber = String(index + 1).padStart(2, "0");

  return (
    <Draggable draggableId={funnelPage.id.toString()} index={index}>
      {(provided, snapshot) => {
        const component = (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={cn(
              "group relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-3 transition-all duration-150",
              activePage
                ? "border-primary/60 bg-primary/[0.06] shadow-sm"
                : "border-border/70 bg-card/70 hover:border-border hover:bg-muted/30",
              snapshot.isDragging && "shadow-xl ring-1 ring-primary/40"
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-muted-foreground/50 transition-colors group-hover:text-muted-foreground" />
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold tabular-nums",
                  activePage
                    ? "border-primary/40 bg-primary/15 text-primary"
                    : "border-border/70 bg-background text-muted-foreground"
                )}
              >
                {stepNumber}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-foreground">
                  {funnelPage.name}
                </p>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  /{funnelPage.pathName || ""}
                </p>
              </div>
            </div>

            {index === 0 && (
              <span className="shrink-0 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                Default
              </span>
            )}
          </div>
        );

        if (!portal) return component;
        if (snapshot.isDragging) {
          return createPortal(component, portal);
        }
        return component;
      }}
    </Draggable>
  );
};

export default FunnelStepCard;
