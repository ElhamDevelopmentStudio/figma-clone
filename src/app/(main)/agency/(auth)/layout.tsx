import { ProjexLogo } from "@/components/global/ProjexLogo";
import Link from "next/link";
import React from "react";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-background p-6">
      <Link href="/site" className="transition-opacity hover:opacity-80">
        <ProjexLogo size={28} />
      </Link>
      {children}
    </div>
  );
};

export default AuthLayout;
