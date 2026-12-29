"use client";

import React, { useMemo, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/global/PageHeader";
import { Calendar, DollarSign, Mail, Search, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import CreateContactButton from "./CreateContactButton";

export type ContactRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalValue: string;
  isActive: boolean;
  ticketCount: number;
};

type Props = {
  contacts: ContactRow[];
  subAccountId: string;
};

export default function ContactsDirectory({ contacts, subAccountId }: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (statusFilter === "active" && !c.isActive) return false;
      if (statusFilter === "inactive" && c.isActive) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    });
  }, [contacts, query, statusFilter]);

  const selected = useMemo(
    () => filtered.find((c) => c.id === selectedId) || null,
    [filtered, selectedId]
  );

  if (contacts.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-5 w-5" />}
        title="No contacts yet"
        description="Add your first contact or capture leads automatically through funnel forms."
        action={<CreateContactButton subAccountId={subAccountId} />}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Search + Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts by name or email..."
            className="h-9 pl-9 text-xs border-border/70 bg-background/70"
          />
        </div>
        <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5 w-fit">
          {(["all", "active", "inactive"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors",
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

      {/* Directory + Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-border/80 bg-background/60",
            selected ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {filtered.length > 0 ? (
            <div className="divide-y divide-border/50">
              {filtered.map((contact) => {
                const isSelected = selected?.id === contact.id;
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => setSelectedId(contact.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors",
                      isSelected
                        ? "bg-primary/[0.06]"
                        : "hover:bg-muted/25"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="h-8 w-8 shrink-0 border border-border/70">
                        <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">
                          {contact.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {contact.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {contact.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <Badge
                        variant="outline"
                        className={cn(
                          "hidden sm:inline-flex text-[11px] font-medium",
                          contact.isActive
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "border-border/70 bg-muted/40 text-muted-foreground"
                        )}
                      >
                        {contact.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                        {contact.totalValue}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No contacts match your current filter.
            </div>
          )}
        </div>

        {selected && (
          <aside className="lg:col-span-4 h-fit rounded-2xl border border-border/80 bg-background/80 p-5 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11 border border-border/70">
                  <AvatarFallback className="bg-primary/15 text-sm font-semibold text-primary">
                    {selected.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {selected.name}
                  </h3>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-1 text-[10px]",
                      selected.isActive
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border/70 text-muted-foreground"
                    )}
                  >
                    {selected.isActive ? "Active customer" : "Lead"}
                  </Badge>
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
                <Mail className="h-3.5 w-3.5" />
                <span className="truncate text-foreground">{selected.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" />
                <span className="font-mono font-semibold text-primary">
                  {selected.totalValue}
                </span>
                <span className="text-muted-foreground">
                  ({selected.ticketCount}{" "}
                  {selected.ticketCount === 1 ? "deal" : "deals"})
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span className="font-mono text-foreground">
                  Added {selected.createdAt}
                </span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
