"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteContact, upsertContact } from "@/lib/queries";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Copy,
  DollarSign,
  Download,
  Edit3,
  Mail,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

type ContactDeal = {
  id: string;
  name: string;
  value: string;
  laneName: string;
  pipelineId: string;
  createdAt: string;
};

type ContactRow = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalValue: string;
  isActive: boolean;
  ticketCount: number;
  deals?: ContactDeal[];
};

export default function ContactsDirectory({
  contacts,
  subAccountId,
}: {
  contacts: ContactRow[];
  subAccountId: string;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<ContactRow[]>(contacts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    contacts[0]?.id ?? null
  );
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((c) => {
      if (statusFilter === "active" && !c.isActive) return false;
      if (statusFilter === "inactive" && c.isActive) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter]);

  const selected = useMemo(
    () => rows.find((c) => c.id === selectedId) || null,
    [rows, selectedId]
  );

  const startEdit = () => {
    if (!selected) return;
    setEditName(selected.name);
    setEditEmail(selected.email);
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!selected || !editName.trim() || !editEmail.trim()) return;
    setSaving(true);
    try {
      await upsertContact({
        id: selected.id,
        name: editName.trim(),
        email: editEmail.trim(),
        subAccountId,
      });
      setRows((prev) =>
        prev.map((r) =>
          r.id === selected.id
            ? { ...r, name: editName.trim(), email: editEmail.trim() }
            : r
        )
      );
      setEditing(false);
      toast.success("Contact updated");
      router.refresh();
    } catch {
      toast.error("Failed to update contact");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await deleteContact(selected.id);
      setRows((prev) => prev.filter((r) => r.id !== selected.id));
      setSelectedId(null);
      toast.success("Contact deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete contact");
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = "Name,Email,Status,Total Value,Deals,Added\n";
    const lines = filtered.map((c) =>
      [c.name, c.email, c.isActive ? "Active" : "Lead", c.totalValue, c.ticketCount, c.createdAt]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob([header + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} contacts`);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Export Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts by name or email..."
            className="h-9 pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5 text-xs">
            {(["all", "active", "inactive"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 capitalize font-medium transition-colors",
                  statusFilter === tab
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="h-8 gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-border/80 bg-background/60",
            selected ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {filtered.length > 0 ? (
            <div className="divide-y divide-border/50">
              {filtered.map((contact) => {
                const isSelected = contact.id === selectedId;
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(contact.id);
                      setEditing(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors",
                      isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="h-9 w-9 border border-border/70">
                        <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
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
                        {contact.isActive ? "Active" : "Lead"}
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
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Edit contact"
                  onClick={startEdit}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete contact"
                  disabled={saving}
                  onClick={handleDelete}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Close contact inspector"
                  onClick={() => setSelectedId(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {editing ? (
              <div className="space-y-3 rounded-xl border border-border/60 bg-card/60 p-3.5">
                <Input
                  aria-label="Contact name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-8 text-xs"
                  placeholder="Name"
                />
                <Input
                  aria-label="Contact email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="h-8 text-xs"
                  placeholder="Email"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(false)}
                    className="h-7 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={saving}
                    onClick={handleSaveEdit}
                    className="h-7 text-xs"
                  >
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 rounded-xl border border-border/60 bg-card/60 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-muted-foreground">
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex min-w-0 items-center gap-2 text-foreground hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{selected.email}</span>
                  </a>
                  <button
                    type="button"
                    aria-label="Copy email"
                    onClick={() => {
                      navigator.clipboard.writeText(selected.email);
                      toast.success("Email copied");
                    }}
                    className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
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
            )}

            {/* Activity Timeline / Linked Deals */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Activity & Linked Deals
              </h4>
              {selected.deals && selected.deals.length > 0 ? (
                <div className="space-y-1.5">
                  {selected.deals.map((deal) => (
                    <Link
                      key={deal.id}
                      href={
                        deal.pipelineId
                          ? `/subaccount/${subAccountId}/pipelines/${deal.pipelineId}`
                          : `/subaccount/${subAccountId}/pipelines`
                      }
                      className="flex items-center justify-between rounded-lg border border-border/60 bg-card/50 px-3 py-2 text-xs transition-colors hover:border-primary/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {deal.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {deal.laneName} · {deal.createdAt}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-primary">
                        {deal.value}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No deals linked yet.
                </p>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
