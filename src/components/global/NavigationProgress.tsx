"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPill, setShowPill] = useState(false);

  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (pillTimerRef.current) {
      clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const done = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(100);
    setShowPill(false);
    finishTimerRef.current = setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 220);
  }, [clearTimers]);

  const start = useCallback(() => {
    clearTimers();
    activeRef.current = true;
    setActive(true);
    setProgress(16);

    trickleRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        const step = prev < 50 ? 9 : prev < 75 ? 4 : 1.5;
        return Math.min(92, prev + step);
      });
    }, 280);

    // Only surface the subtle pill if navigation takes longer than 400ms
    pillTimerRef.current = setTimeout(() => {
      if (activeRef.current) setShowPill(true);
    }, 400);

    // Safety fallback so bar never gets stuck if navigation is aborted
    safetyTimerRef.current = setTimeout(() => {
      done();
    }, 18000);
  }, [clearTimers, done]);

  // Complete whenever the URL settles
  const routeKey = `${pathname}?${searchParams?.toString() || ""}`;
  const prevRouteKeyRef = useRef(routeKey);

  useEffect(() => {
    if (prevRouteKeyRef.current !== routeKey) {
      prevRouteKeyRef.current = routeKey;
      done();
    }
  }, [routeKey, done]);

  // Intercept internal link clicks, back/forward, and programmatic pushState
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      ) {
        return;
      }

      try {
        const dest = new URL(href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const current = new URL(window.location.href);
        if (
          dest.pathname === current.pathname &&
          dest.search === current.search
        ) {
          return;
        }
        start();
      } catch {
        // Ignore malformed URLs
      }
    };

    const handlePopState = () => start();

    const origPushState = window.history.pushState.bind(window.history);
    window.history.pushState = function (...args) {
      try {
        const nextUrl = args[2];
        if (nextUrl) {
          const dest = new URL(String(nextUrl), window.location.href);
          const current = new URL(window.location.href);
          if (
            dest.pathname !== current.pathname ||
            dest.search !== current.search
          ) {
            // Schedule asynchronously so we don't setState inside React's commit
            queueMicrotask(() => {
              if (
                window.location.pathname !== dest.pathname ||
                window.location.search !== dest.search
              ) {
                start();
              }
            });
          }
        }
      } catch {
        // Ignore
      }
      return origPushState(...args);
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.history.pushState = origPushState;
      clearTimers();
    };
  }, [start, clearTimers]);

  if (!active) return null;

  return (
    <>
      {/* Top 2.5px Emerald Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[99999] h-[2.5px] bg-transparent"
      >
        <div
          className="h-full bg-primary shadow-[0_0_12px_rgba(16,185,129,0.75)] transition-[width,opacity] duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: progress >= 100 ? 0 : 1,
          }}
        />
      </div>

      {/* Subtle Floating Indicator for Longer Route Loads */}
      {showPill && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-[99998] flex items-center gap-2 rounded-full border border-border/80 bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Loading page…</span>
        </div>
      )}
    </>
  );
}
