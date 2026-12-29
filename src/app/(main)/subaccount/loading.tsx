import { WorkspacePageSkeleton } from "@/components/global/WorkspacePageSkeleton";
import React from "react";

export default function LoadingSubaccountPage() {
  return (
    <div className="h-screen w-screen bg-background">
      <WorkspacePageSkeleton />
    </div>
  );
}
