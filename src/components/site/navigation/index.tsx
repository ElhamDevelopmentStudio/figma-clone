"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import React from "react";

const Navigation = () => {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-zinc-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/site" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-950 text-xs font-bold text-white">
            P
          </span>
          <span className="text-[16px] font-semibold tracking-tight text-zinc-950">
            Projex
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-zinc-600">
          <Link
            href="#builder"
            className="transition-colors hover:text-zinc-950"
          >
            Page Builder
          </Link>
          <Link
            href="#pipelines"
            className="transition-colors hover:text-zinc-950"
          >
            Pipelines
          </Link>
          <Link
            href="#pricing"
            className="transition-colors hover:text-zinc-950"
          >
            Pricing
          </Link>
          <Link href="#faq" className="transition-colors hover:text-zinc-950">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {!user && (
            <Link
              href="/agency/sign-in"
              className="hidden sm:inline-flex px-3 py-1.5 text-[14px] font-medium text-zinc-600 transition-colors hover:text-zinc-950"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/agency"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-950 px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-zinc-800"
          >
            {user ? "Open workspace" : "Get started free"}
          </Link>
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default Navigation;
