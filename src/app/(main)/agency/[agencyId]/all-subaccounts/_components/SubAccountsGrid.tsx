"use client";

import React, { useMemo, useState } from "react";
import { SubAccount } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  GitBranch,
  Globe,
  Mail,
  MapPin,
  Phone,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { EmptyState } from "@/components/global/PageHeader";
import { cn } from "@/lib/utils";
import DeleteButton from "./DeleteButton";

type Props = {
  subAccounts: SubAccount[];
};

export default function SubAccountsGrid({ subAccounts }: Props) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    subAccounts[0]?.id ?? null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subAccounts;
    return subAccounts.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.companyEmail.toLowerCase().includes(q)
    );
  }, [subAccounts, query]);

  const selected = useMemo(
    () => filtered.find((s) => s.id === selectedId) || null,
    [filtered, selectedId]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client workspaces..."
            className="h-9 pl-9 text-xs border-border/70 bg-background/70"
          />
        </div>
        <span className="hidden font-mono text-xs text-muted-foreground sm:inline tabular-nums">
          {filtered.length} {filtered.length === 1 ? "workspace" : "workspaces"}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Workspace Roster */}
          <div
            className={cn(
              "space-y-2.5",
              selected ? "lg:col-span-7" : "lg:col-span-12"
            )}
          >
            {filtered.map((subaccount) => {
              const isSelected = selected?.id === subaccount.id;
              return (
                <div
                  key={subaccount.id}
                  onClick={() => setSelectedId(subaccount.id)}
                  className={cn(
                    "group flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-all",
                    isSelected
                      ? "border-primary/50 bg-primary/[0.04]"
                      : "border-border/70 bg-background/60 hover:border-border hover:bg-muted/20"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/40">
                      <Image
                        src={subaccount.subAccountLogo}
                        alt={subaccount.name}
                        fill
                        sizes="44px"
                        className="object-contain p-1.5"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-foreground">
                        {subaccount.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {subaccount.companyEmail}
                      </p>
                      {subaccount.address && (
                        <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground/75">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{subaccount.address}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/subaccount/${subaccount.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-border/70 bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Quick Inspector Panel */}
          {selected && (
            <aside className="lg:col-span-5 h-fit rounded-2xl border border-border/80 bg-background/80 p-5 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted/40">
                    <Image
                      src={selected.subAccountLogo}
                      alt={selected.name}
                      fill
                      sizes="48px"
                      className="object-contain p-1.5"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {selected.name}
                    </h3>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {selected.connectAccountId
                        ? "Stripe Connected"
                        : "Stripe Pending"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2.5 rounded-xl border border-border/60 bg-card/60 p-3.5 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate text-foreground">
                    {selected.companyEmail}
                  </span>
                </div>
                {selected.companyPhone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-mono text-foreground">
                      {selected.companyPhone}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate text-foreground">
                    {[selected.address, selected.city, selected.country]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Quick Jump
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      label: "Funnels",
                      href: `/subaccount/${selected.id}/funnels`,
                      icon: Globe,
                    },
                    {
                      label: "Pipelines",
                      href: `/subaccount/${selected.id}/pipelines`,
                      icon: GitBranch,
                    },
                    {
                      label: "Contacts",
                      href: `/subaccount/${selected.id}/contacts`,
                      icon: Users,
                    },
                    {
                      label: "Settings",
                      href: `/subaccount/${selected.id}/settings`,
                      icon: Settings,
                    },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center gap-2 rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40"
                    >
                      <item.icon className="h-3.5 w-3.5 text-primary" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border/60 pt-4">
                <Link
                  href={`/subaccount/${selected.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Enter Workspace
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="border-border/70 bg-card">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete &ldquo;{selected.name}&rdquo;?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. It will permanently delete
                        this sub account and all associated funnels, pipelines,
                        contacts, and media.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        <DeleteButton subAccountId={selected.id} />
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </aside>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<Building2 className="h-5 w-5" />}
          title={query ? "No matching workspaces" : "No sub accounts yet"}
          description={
            query
              ? "Try adjusting your search query."
              : "Create your first client workspace to manage funnels, pipelines, and billing."
          }
        />
      )}
    </div>
  );
}
