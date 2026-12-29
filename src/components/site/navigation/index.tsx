"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import React from "react";

const Navigation = () => {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#d5d2c8] bg-white text-[#222220]">
      {/* Old-school slim top utility bar */}
      <div className="border-b border-[#e5e2d9] bg-[#2b2a27] text-[#d6d3c9]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-1.5 text-[11px]">
          <span>
            Projex CMS — Multi-client websites, pipelines &amp; Stripe checkout
          </span>
          <span className="hidden sm:inline text-[#a8a497]">
            Questions? Write to{" "}
            <a
              href="mailto:hello@projex.app"
              className="underline hover:text-white"
            >
              hello@projex.app
            </a>
          </span>
        </div>
      </div>

      {/* Main header bar */}
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/site" className="flex items-baseline gap-2">
          <span
            className="text-2xl font-bold tracking-tight text-[#1b1b18]"
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          >
            Projex
          </span>
          <span className="border border-[#c9c5b8] bg-[#f4f2eb] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-[#5c5a52]">
            CMS
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[13px] text-[#45443e]">
          <Link href="#features" className="hover:text-[#111] hover:underline">
            What&apos;s inside
          </Link>
          <Link
            href="#how-it-works"
            className="hover:text-[#111] hover:underline"
          >
            How it works
          </Link>
          <Link href="#pricing" className="hover:text-[#111] hover:underline">
            Pricing
          </Link>
          <Link href="#faq" className="hover:text-[#111] hover:underline">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {!user && (
            <Link
              href="/agency/sign-in"
              className="text-[13px] font-medium text-[#2c5aa0] underline hover:text-[#1d3f73]"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/agency"
            className="inline-flex items-center justify-center rounded-[3px] border border-[#1b6136] bg-gradient-to-b from-[#2f9e5b] to-[#237a45] px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.12)] hover:from-[#298f51] hover:to-[#1e6b3c]"
          >
            {user ? "Open Dashboard" : "Create Free Account"}
          </Link>
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default Navigation;
