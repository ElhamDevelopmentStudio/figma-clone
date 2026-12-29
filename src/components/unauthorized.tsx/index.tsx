import { ProjexLogo } from "@/components/global/ProjexLogo";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import React from "react";

const Unauthorized = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background p-6">
      <Link href="/site" className="transition-opacity hover:opacity-80">
        <ProjexLogo size={26} />
      </Link>
      <div className="w-full max-w-md rounded-xl border border-border/60 bg-card/80 p-8 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Unauthorized access
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground">
            You don&apos;t have permission to view this workspace. Contact your
            agency owner or support to request access.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
