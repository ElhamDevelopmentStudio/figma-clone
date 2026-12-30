"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, Download, MonitorSmartphone, Share, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PWAContextValue = {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  promptInstall: () => Promise<void>;
};

const PWAContext = createContext<PWAContextValue>({
  canInstall: false,
  isInstalled: false,
  isIOS: false,
  promptInstall: async () => {},
});

const DISMISS_KEY = "projex:pwa-banner-dismissed";

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect standalone installed mode (Desktop PWA, Android TWA/PWA, iOS Home Screen)
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIOS(ios);

    // Register Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                toast("Update available", {
                  description: "A newer version of Projex is ready.",
                  action: {
                    label: "Reload",
                    onClick: () => {
                      newWorker.postMessage({ type: "SKIP_WAITING" });
                      window.location.reload();
                    },
                  },
                });
              }
            });
          });
        })
        .catch(() => {
          // Ignore registration errors in restricted contexts
        });
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      try {
        const dismissed = window.localStorage.getItem(DISMISS_KEY);
        if (!dismissed && !standalone) {
          setShowBanner(true);
        }
      } catch {
        if (!standalone) setShowBanner(true);
      }
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowBanner(false);
      toast.success("Projex installed to your device");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (isInstalled) {
      toast.success("Projex is already installed");
      return;
    }

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setShowBanner(false);
      }
      setDeferredPrompt(null);
      return;
    }

    // Fallback instructions for iOS Safari or browsers without beforeinstallprompt
    setShowGuideModal(true);
  }, [deferredPrompt, isInstalled]);

  const dismissBanner = () => {
    setShowBanner(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Ignore
    }
  };

  return (
    <PWAContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt),
        isInstalled,
        isIOS,
        promptInstall,
      }}
    >
      {children}

      {/* Subtle Install Pill (Desktop & Android Chrome/Edge when installable) */}
      {showBanner && !isInstalled && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-xl border border-border/80 bg-card/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <MonitorSmartphone className="h-4 w-4" />
          </div>
          <div className="pr-1">
            <p className="text-xs font-semibold text-foreground">
              Install Projex App
            </p>
            <p className="text-[11px] text-muted-foreground">
              Launch directly from your dock or home screen
            </p>
          </div>
          <Button
            size="sm"
            onClick={promptInstall}
            className="h-7 gap-1 px-2.5 text-[11px]"
          >
            <Download className="h-3 w-3" />
            Install
          </Button>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss install prompt"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean Fallback Install Guide (iOS Safari / Firefox / Already-dismissed Desktop) */}
      <Dialog open={showGuideModal} onOpenChange={setShowGuideModal}>
        <DialogContent className="max-w-md border-border/80 bg-card">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Install Projex as an App
            </DialogTitle>
            <DialogDescription className="text-xs">
              Run Projex in its own standalone window on desktop or mobile.
            </DialogDescription>
          </DialogHeader>

          {isIOS ? (
            <ol className="space-y-3 pt-1 text-xs text-muted-foreground">
              <li className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-background/70 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary">
                  1
                </span>
                <span>
                  Tap the{" "}
                  <strong className="inline-flex items-center gap-1 text-foreground">
                    Share <Share className="h-3 w-3" />
                  </strong>{" "}
                  button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-background/70 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary">
                  2
                </span>
                <span>
                  Scroll down and tap{" "}
                  <strong className="text-foreground">
                    Add to Home Screen
                  </strong>
                  , then tap <strong className="text-foreground">Add</strong>.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-3 pt-1 text-xs text-muted-foreground">
              <li className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-background/70 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary">
                  1
                </span>
                <span>
                  In Chrome, Edge, or Brave, click the{" "}
                  <strong className="text-foreground">Install icon</strong> on
                  the right side of the address bar (or open the browser menu).
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-background/70 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary">
                  2
                </span>
                <span>
                  Choose{" "}
                  <strong className="text-foreground">Install Projex</strong> to
                  pin it to your macOS Dock, Windows Taskbar, or Android Home
                  Screen.
                </span>
              </li>
            </ol>
          )}
        </DialogContent>
      </Dialog>
    </PWAContext.Provider>
  );
}

export function usePWA() {
  return useContext(PWAContext);
}

export function PWAInstallButton() {
  const { isInstalled, promptInstall } = usePWA();

  if (isInstalled) {
    return (
      <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Installed
      </span>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={promptInstall}
      className="h-8 w-fit shrink-0 gap-1.5 text-xs border-border/70"
    >
      <Download className="h-3.5 w-3.5" />
      Install App
    </Button>
  );
}
