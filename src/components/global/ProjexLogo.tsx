import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  size?: number;
  showWordmark?: boolean;
  className?: string;
};

export function ProjexLogo({
  size = 28,
  showWordmark = true,
  className,
}: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="6.5"
          className="fill-zinc-950 stroke-zinc-800 dark:fill-zinc-950 dark:stroke-zinc-700"
          strokeWidth="1.25"
        />
        <path
          d="M9.5 8.5H17.5C20.5376 8.5 23 10.9624 23 14C23 17.0376 20.5376 19.5 17.5 19.5H13.5V24H9.5V8.5Z"
          fill="#FAFAFA"
        />
        <rect
          x="13.5"
          y="12.25"
          width="4.25"
          height="3.5"
          rx="1.25"
          fill="#10B981"
        />
        <rect
          x="17.5"
          y="20.75"
          width="5.5"
          height="3.25"
          rx="1"
          fill="#10B981"
        />
      </svg>

      {showWordmark && (
        <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-foreground">
          Projex
        </span>
      )}
    </span>
  );
}
