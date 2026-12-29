"use client";

import { GetMediaFiles } from "@/lib/types";
import React, { useMemo, useState } from "react";
import MediaUploadButton from "./UploadButton";
import MediaCard from "./MediaCard";
import { ImageIcon, Search } from "lucide-react";
import { Input } from "../ui/input";
import {
  EmptyState,
  PageContainer,
  PageHeader,
} from "@/components/global/PageHeader";

type Props = {
  data: GetMediaFiles;
  subaccountId: string;
};

const MediaComponent = ({ data, subaccountId }: Props) => {
  const [query, setQuery] = useState("");
  const files = data?.Media || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.name.toLowerCase().includes(q));
  }, [files, query]);

  return (
    <PageContainer className="pb-12">
      <PageHeader
        title="Media"
        description="Upload and manage images and assets used across your funnels."
        actions={<MediaUploadButton subAccountId={subaccountId} />}
      />

      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search media files..."
            className="h-9 pl-9 text-xs border-border/60 bg-card/60"
          />
        </div>
        <span className="hidden text-xs text-muted-foreground sm:inline tabular-nums">
          {filtered.length} {filtered.length === 1 ? "file" : "files"}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((file) => (
            <MediaCard key={file.id} file={file} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title={query ? "No matching files" : "No media files yet"}
          description={
            query
              ? "Try a different search term."
              : "Upload images to reuse them across your funnel pages and branding."
          }
          action={
            !query ? <MediaUploadButton subAccountId={subaccountId} /> : undefined
          }
        />
      )}
    </PageContainer>
  );
};

export default MediaComponent;
