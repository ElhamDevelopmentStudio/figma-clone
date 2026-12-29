"use client";

import React, { useMemo, useState } from "react";
import { SubAccount } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Search, Trash2 } from "lucide-react";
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
import DeleteButton from "./DeleteButton";

type Props = {
  subAccounts: SubAccount[];
};

export default function SubAccountsGrid({ subAccounts }: Props) {
  const [query, setQuery] = useState("");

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sub accounts..."
            className="h-9 pl-9 text-xs border-border/60 bg-card/60"
          />
        </div>
        <span className="hidden text-xs text-muted-foreground sm:inline tabular-nums">
          {filtered.length} {filtered.length === 1 ? "account" : "accounts"}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subaccount) => (
            <div
              key={subaccount.id}
              className="group relative flex flex-col justify-between rounded-xl border border-border/60 bg-card/80 p-4 transition-all duration-150 hover:border-border hover:bg-card"
            >
              <Link
                href={`/subaccount/${subaccount.id}`}
                className="flex items-start gap-3.5"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40">
                  <Image
                    src={subaccount.subAccountLogo}
                    alt={subaccount.name}
                    fill
                    sizes="48px"
                    className="object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {subaccount.name}
                    </h3>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {subaccount.companyEmail}
                  </p>
                  {subaccount.address && (
                    <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground/80">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{subaccount.address}</span>
                    </p>
                  )}
                </div>
              </Link>

              <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                <Link
                  href={`/subaccount/${subaccount.id}`}
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Open workspace
                </Link>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="border-border/70 bg-card">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete &ldquo;{subaccount.name}&rdquo;?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. It will permanently delete
                        this sub account and all of its funnels, pipelines,
                        contacts, and media.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        <DeleteButton subAccountId={subaccount.id} />
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Building2 className="h-5 w-5" />}
          title={query ? "No matching sub accounts" : "No sub accounts yet"}
          description={
            query
              ? "Try adjusting your search query."
              : "Create your first client sub account to manage funnels, pipelines, and billing."
          }
        />
      )}
    </div>
  );
}
