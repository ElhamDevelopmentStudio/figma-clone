"use client";

import React from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getBezierPath,
  useReactFlow,
} from "@xyflow/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function WorkflowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  selected,
  animated,
  label,
  style,
}: EdgeProps) {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.35,
  });

  const labelStr = label ? String(label) : "";
  const isTrue = labelStr.toLowerCase() === "true";
  const isFalse = labelStr.toLowerCase() === "false";

  const strokeColor = animated
    ? "#10b981"
    : selected
      ? "#10b981"
      : isTrue
        ? "rgba(16, 185, 129, 0.55)"
        : isFalse
          ? "rgba(244, 63, 94, 0.5)"
          : "hsl(var(--muted-foreground) / 0.38)";

  return (
    <>
      {/* Subtle glow underlay when active or selected */}
      {(animated || selected) && (
        <path
          d={edgePath}
          fill="none"
          stroke="#10b981"
          strokeOpacity={0.22}
          strokeWidth={6}
          className="pointer-events-none"
        />
      )}

      <BaseEdge
        path={edgePath}
        style={{
          strokeWidth: selected || animated ? 2.25 : 1.75,
          stroke: strokeColor,
          ...style,
        }}
      />

      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan flex items-center gap-1"
        >
          {labelStr && (
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider shadow-sm",
                isTrue &&
                  "border-emerald-500/35 bg-emerald-950/90 text-emerald-300",
                isFalse && "border-rose-500/35 bg-rose-950/90 text-rose-300",
                !isTrue &&
                  !isFalse &&
                  "border-border/80 bg-card/95 text-muted-foreground"
              )}
            >
              {labelStr}
            </span>
          )}
          {selected && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEdges((eds) => eds.filter((edge) => edge.id !== id));
                window.dispatchEvent(new CustomEvent("projex:workflow-dirty"));
              }}
              title="Disconnect edge"
              className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-md transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-400"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
