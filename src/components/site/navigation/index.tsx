"use client";

import { ModeToggle } from "@/components/global/mode-toggle";
import { UserButton, useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const Navigation = () => {
  const { user } = useUser();

  return (
    <header className="fixed top-0 right-0 left-0 z-30 h-14 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/site" className="flex items-center gap-2.5">
          <Image
            src="/assets/plura-logo.svg"
            width={28}
            height={28}
            alt="Projex logo"
          />
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            Projex
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-muted-foreground">
          <Link
            href="#features"
            className="transition-colors hover:text-foreground"
          >
            Features
          </Link>
          <Link
            href="#pricing"
            className="transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
          <Link
            href="#join"
            className="transition-colors hover:text-foreground"
          >
            Get Started
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/agency"
            className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {user ? "Dashboard" : "Sign in"}
          </Link>
          <UserButton />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default Navigation;
