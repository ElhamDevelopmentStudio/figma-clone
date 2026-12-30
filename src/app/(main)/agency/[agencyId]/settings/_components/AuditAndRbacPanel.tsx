"use client";

import React, { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Search, ShieldCheck, ScrollText } from "lucide-react";
import { toast } from "sonner";

type AuditEntry = {
  id: string;
  message: string;
  actorName: string;
  actorRole: string;
  createdAt: string;
};

type FeatureKey =
  | "editFunnels"
  | "publishSites"
  | "managePipelines"
  | "manageAutomations"
  | "manageBilling";

const FEATURES: { key: FeatureKey; label: string }[] = [
  { key: "editFunnels", label: "Edit Funnels" },
  { key: "publishSites", label: "Publish Sites" },
  { key: "managePipelines", label: "Manage Pipelines" },
  { key: "manageAutomations", label: "Manage Automations" },
  { key: "manageBilling", label: "Manage Billing" },
];

const INITIAL_MATRIX: Record<string, Record<FeatureKey, boolean>> = {
  AGENCY_OWNER: {
    editFunnels: true,
    publishSites: true,
    managePipelines: true,
    manageAutomations: true,
    manageBilling: true,
  },
  AGENCY_ADMIN: {
    editFunnels: true,
    publishSites: true,
    managePipelines: true,
    manageAutomations: true,
    manageBilling: false,
  },
  SUBACCOUNT_USER: {
    editFunnels: true,
    publishSites: false,
    managePipelines: true,
    manageAutomations: false,
    manageBilling: false,
  },
};

export default function AuditAndRbacPanel({
  auditLogs,
}: {
  auditLogs: AuditEntry[];
}) {
  const [matrix, setMatrix] = useState(INITIAL_MATRIX);
  const [query, setQuery] = useState("");

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (entry) =>
        entry.message.toLowerCase().includes(q) ||
        entry.actorName.toLowerCase().includes(q)
    );
  }, [auditLogs, query]);

  const toggleCapability = (role: string, key: FeatureKey) => {
    if (role === "AGENCY_OWNER") return;
    setMatrix((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: !prev[role][key],
      },
    }));
    toast.success(`Updated ${role.replace("_", " ")} permission`);
  };

  return (
    <div className="space-y-6">
      {/* Granular Feature-Level RBAC Matrix */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">
            Feature-Level Role Permissions
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Role</th>
                {FEATURES.map((f) => (
                  <th key={f.key} className="px-2 py-2 text-center font-medium">
                    {f.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {Object.entries(matrix).map(([role, perms]) => (
                <tr key={role}>
                  <td className="py-3 pr-4 font-mono text-[11px] font-medium text-foreground">
                    {role}
                  </td>
                  {FEATURES.map((f) => (
                    <td key={f.key} className="px-2 py-3 text-center">
                      <Switch
                        checked={perms[f.key]}
                        disabled={role === "AGENCY_OWNER"}
                        aria-label={`${role} ${f.label}`}
                        onCheckedChange={() => toggleCapability(role, f.key)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Searchable Audit Log */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Workspace Audit Log ({filteredLogs.length})
            </h3>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Filter audit logs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by action or user..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        {filteredLogs.length > 0 ? (
          <div className="divide-y divide-border/50 rounded-xl border border-border/60 bg-background/70">
            {filteredLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-1 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {entry.message}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {entry.actorName}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {entry.actorRole}
                  </Badge>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {entry.createdAt}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No audit log entries match your filter.
          </p>
        )}
      </div>
    </div>
  );
}
