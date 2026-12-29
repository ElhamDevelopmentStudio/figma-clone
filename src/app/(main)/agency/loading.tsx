import { WorkspacePageSkeleton } from "@/components/global/WorkspacePageSkeleton";
import React from "react";

export default function LoadingAgencyPage() {
  return (
    <div className="h-screen w-screen bg-background">
      <WorkspacePageSkeleton />
    </div>
  );
}
