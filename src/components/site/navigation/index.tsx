"use client";

import { ModeToggle } from "@/components/global/mode-toggle";
import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import React from "react";

const Navigation = () => {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/site" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            P
          </span>
          <span className="text-[15.5px] font-semibold tracking-tight text-foreground">
            Projex
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-muted-foreground">
          <Link
            href="#builder"
            className="transition-colors hover:text-foreground"
          >
            Page Builder
          </Link>
          <Link
            href="#pipelines"
            className="transition-colors hover:text-foreground"
          >
            Pipelines
          </Link>
          <Link
            href="#pricing"
            className="transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
          <Link
            href="#faq"
            className="transition-colors hover:text-foreground"
          >
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {!user && (
            <Link
              href="/agency/sign-in"
              className="hidden sm:inline-flex px-2.5 py-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/agency"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {user ? "Open workspace" : "Get started free"}
          </Link>
          <UserButton />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default Navigation;
