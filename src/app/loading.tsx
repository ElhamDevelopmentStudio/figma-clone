import { Loader2 } from "lucide-react";
import React from "react";

export default function RootLoading() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-background text-foreground">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-card shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        Loading workspace…
      </p>
    </div>
  );
}
