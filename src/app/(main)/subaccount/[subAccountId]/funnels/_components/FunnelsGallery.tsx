"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FunnelsForSubAccount } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import CustomModal from "@/components/global/CustomModal";
import FunnelForm from "@/components/forms/FunnelForm";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/global/PageHeader";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";

type Props = {
  funnels: FunnelsForSubAccount[];
  subAccountId: string;
};

export default function FunnelsGallery({ funnels, subAccountId }: Props) {
  const { setOpen } = useModal();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "live" | "draft">(
    "all"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const stats = useMemo(() => {
    const liveCount = funnels.filter((f) => f.published).length;
    const totalPages = funnels.reduce((sum, f) => sum + f.FunnelPages.length, 0);
    const totalVisits = funnels.reduce(
      (sum, f) =>
        sum + f.FunnelPages.reduce((pSum, p) => pSum + (p.visits || 0), 0),
      0
    );
    return { total: funnels.length, liveCount, totalPages, totalVisits };
  }, [funnels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return funnels.filter((f) => {
      if (statusFilter === "live" && !f.published) return false;
      if (statusFilter === "draft" && f.published) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        (f.subDomainName || "").toLowerCase().includes(q) ||
        (f.description || "").toLowerCase().includes(q)
      );
    });
  }, [funnels, query, statusFilter]);

  const handleCreateFunnel = () => {
    setOpen(
      <CustomModal
        title="Create a Funnel"
        subheading="Build a multi-step funnel with custom subdomains and checkout pages."
      >
        <FunnelForm subAccountId={subAccountId} />
      </CustomModal>
    );
  };

  const getLiveUrl = (subDomainName: string | null) => {
    if (!subDomainName) return null;
    const scheme = process.env.NEXT_PUBLIC_SCHEME || "http://";
    const domain = process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000";
    return `${scheme}${subDomainName}.${domain}`;
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast("Copied funnel URL", { description: url });
  };

  return (
    <div className="space-y-6">
      {/* Compact Metric Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Funnels", value: stats.total },
          { label: "Published Live", value: stats.liveCount, accent: true },
          { label: "Total Steps", value: stats.totalPages },
          { label: "Total Visits", value: stats.totalVisits.toLocaleString() },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border/70 bg-background/60 px-4 py-3"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <p
              className={cn(
                "mt-1 font-mono text-xl font-semibold tabular-nums",
                item.accent ? "text-primary" : "text-foreground"
              )}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Toolbar: Search + Status Filter + View Switcher + New CTA */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search funnels or subdomains..."
              className="h-9 pl-9 text-xs border-border/70 bg-background/70"
            />
          </div>

          <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5">
            {(["all", "live", "draft"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                  statusFilter === tab
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1.5 transition-colors",
                viewMode === "grid"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "rounded-md p-1.5 transition-colors",
                viewMode === "list"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            size="sm"
            onClick={handleCreateFunnel}
            className="h-8 gap-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            New Funnel
          </Button>
        </div>
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((funnel) => {
              const liveUrl = getLiveUrl(funnel.subDomainName);
              const visits = funnel.FunnelPages.reduce(
                (sum, p) => sum + (p.visits || 0),
                0
              );

              return (
                <div
                  key={funnel.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-background/70 p-5 transition-all duration-150 hover:border-primary/40 hover:bg-background"
                >
                  <div className="space-y-4">
                    {/* Top row: Icon + Name + Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-card">
                          {funnel.favicon ? (
                            <Image
                              src={funnel.favicon}
                              alt={funnel.name}
                              fill
                              sizes="40px"
                              className="object-contain p-1.5"
                            />
                          ) : (
                            <Globe className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/subaccount/${subAccountId}/funnels/${funnel.id}`}
                            className="block truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary"
                          >
                            {funnel.name}
                          </Link>
                          <p className="truncate text-[11px] text-muted-foreground">
                            Updated{" "}
                            {new Date(funnel.updatedAt).toLocaleDateString(
                              undefined,
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium",
                          funnel.published
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "border-border/70 bg-muted/50 text-muted-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            funnel.published
                              ? "bg-primary"
                              : "bg-muted-foreground/60"
                          )}
                        />
                        {funnel.published ? "Live" : "Draft"}
                      </span>
                    </div>

                    {/* Subdomain URL pill */}
                    {liveUrl ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card/70 px-3 py-2">
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate font-mono text-[11px] text-muted-foreground transition-colors hover:text-primary"
                        >
                          {funnel.subDomainName}.
                          {process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000"}
                        </a>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => copyUrl(liveUrl)}
                            aria-label="Copy funnel URL"
                            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open live funnel"
                            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-dashed border-border/60 bg-card/40 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                        No subdomain configured
                      </div>
                    )}

                    {/* Description if present */}
                    {funnel.description && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {funnel.description}
                      </p>
                    )}
                  </div>

                  {/* Footer stats + CTA */}
                  <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5">
                    <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {funnel.FunnelPages.length}{" "}
                        {funnel.FunnelPages.length === 1 ? "step" : "steps"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {visits}
                      </span>
                    </div>

                    <Link
                      href={`/subaccount/${subAccountId}/funnels/${funnel.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      Manage
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/70 divide-y divide-border/50">
            {filtered.map((funnel) => {
              const liveUrl = getLiveUrl(funnel.subDomainName);
              const visits = funnel.FunnelPages.reduce(
                (sum, p) => sum + (p.visits || 0),
                0
              );
              return (
                <div
                  key={funnel.id}
                  className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-card">
                      {funnel.favicon ? (
                        <Image
                          src={funnel.favicon}
                          alt={funnel.name}
                          fill
                          sizes="36px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <Globe className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/subaccount/${subAccountId}/funnels/${funnel.id}`}
                          className="truncate text-sm font-semibold text-foreground hover:text-primary"
                        >
                          {funnel.name}
                        </Link>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-mono text-[10px]",
                            funnel.published
                              ? "border-primary/30 bg-primary/10 text-primary"
                              : "border-border/70 text-muted-foreground"
                          )}
                        >
                          {funnel.published ? "Live" : "Draft"}
                        </span>
                      </div>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {liveUrl
                          ? `${funnel.subDomainName}.${process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000"}`
                          : "No subdomain"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {funnel.FunnelPages.length} steps · {visits} visits
                    </span>
                    <Link
                      href={`/subaccount/${subAccountId}/funnels/${funnel.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border/70 bg-card px-3 text-xs font-medium text-foreground hover:border-primary/50 hover:text-primary"
                    >
                      Manage
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <EmptyState
          icon={<Globe className="h-5 w-5" />}
          title={query || statusFilter !== "all" ? "No matching funnels" : "No funnels yet"}
          description={
            query || statusFilter !== "all"
              ? "Try adjusting your search query or status filter."
              : "Create your first funnel to design pages and publish to a custom subdomain."
          }
          action={
            !query && statusFilter === "all" ? (
              <Button size="sm" onClick={handleCreateFunnel} className="h-8 gap-1.5 px-3 text-xs">
                <Plus className="h-3.5 w-3.5" />
                New Funnel
              </Button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
