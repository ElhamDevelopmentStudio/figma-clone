"use client";

import { ModeToggle } from "@/components/global/mode-toggle";
import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import React from "react";

const Navigation = () => {
  const { user } = useUser();

  return (
    <header className="fixed top-0 right-0 left-0 z-30 h-16 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/site" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            P
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            Projex
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-muted-foreground">
          <Link
            href="#platform"
            className="transition-colors hover:text-foreground"
          >
            Platform
          </Link>
          <Link
            href="#workflow"
            className="transition-colors hover:text-foreground"
          >
            Workflow
          </Link>
          <Link
            href="#pricing"
            className="transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/agency"
            className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {user ? "Open Workspace" : "Launch Agency"}
          </Link>
          <UserButton />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default Navigation;
