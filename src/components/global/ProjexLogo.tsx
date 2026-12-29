import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  size?: number;
  showWordmark?: boolean;
  className?: string;
};

export function ProjexLogo({
  size = 24,
  showWordmark = true,
  className,
}: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 text-foreground"
      >
        <path d="M5 5H11.5L27 27H20.5L5 5Z" fill="currentColor" />
        <path d="M20.5 5H27L20.4 14.4L17.1 9.7L20.5 5Z" fill="#10B981" />
        <path d="M11.5 27H5L11.6 17.6L14.9 22.3L11.5 27Z" fill="#10B981" />
      </svg>

      {showWordmark && (
        <span className="text-[15.5px] font-semibold tracking-[-0.025em] text-foreground">
          Projex
        </span>
      )}
    </span>
  );
}
