import { ProjexLogo } from "@/components/global/ProjexLogo";
import { Loader2 } from "lucide-react";
import React from "react";

export default function RootLoading() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <ProjexLogo size={30} />
      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
        <span>Loading workspace…</span>
      </div>
    </div>
  );
}
