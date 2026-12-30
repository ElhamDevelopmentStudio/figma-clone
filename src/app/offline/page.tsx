"use client";

import { ProjexLogo } from "@/components/global/ProjexLogo";
import { Button } from "@/components/ui/button";
import { RefreshCw, WifiOff } from "lucide-react";
import React from "react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background p-6 text-foreground">
      <ProjexLogo size={28} />
      <div className="w-full max-w-md rounded-2xl border border-border/80 bg-card/80 p-8 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
          <WifiOff className="h-5 w-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            You&apos;re offline
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Projex couldn&apos;t reach the network. Check your connection and
            try again to resume working.
          </p>
        </div>
        <div className="pt-1">
          <Button
            size="sm"
            onClick={() => window.location.reload()}
            className="h-9 gap-2 px-4 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </Button>
        </div>
      </div>
    </div>
  );
}
