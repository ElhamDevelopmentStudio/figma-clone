"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Agency,
  AgencySidebarOption,
  SubAccount,
  SubAccountSidebarOption,
} from "@prisma/client";
import {
  ArrowRight,
  Building2,
  Compass,
  Plus,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useSidebar } from "@/components/sidebar/SidebarProvider";

type Props = {
  type: "agency" | "subaccount";
  sidebarOpt: (AgencySidebarOption | SubAccountSidebarOption)[];
  subAccounts: SubAccount[];
  agency?: Agency | null;
  canManageAgency: boolean;
  onCreateSubaccount?: () => void;
};

export default function CommandPalette({
  sidebarOpt,
  subAccounts,
  agency,
  canManageAgency,
  onCreateSubaccount,
}: Props) {
  const { isCommandOpen, setCommandOpen } = useSidebar();
  const router = useRouter();

  const navigate = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog open={isCommandOpen} onOpenChange={setCommandOpen}>
      <CommandInput placeholder="Jump to page, workspace, or action..." />
      <CommandList className="max-h-[360px]">
        <CommandEmpty className="py-8 text-center text-xs text-muted-foreground">
          No matching commands or workspaces.
        </CommandEmpty>

        <CommandGroup heading="Navigation">
          {sidebarOpt.map((item) => (
            <CommandItem
              key={item.id}
              value={`nav-${item.name}`}
              onSelect={() => navigate(item.link)}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <Compass className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{item.name}</span>
              </div>
              <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
            </CommandItem>
          ))}
        </CommandGroup>

        {(canManageAgency || subAccounts.length > 0) && <CommandSeparator />}

        <CommandGroup heading="Workspaces">
          {canManageAgency && agency && (
            <CommandItem
              value={`agency-${agency.name}`}
              onSelect={() => navigate(`/agency/${agency.id}`)}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <span>{agency.name}</span>
                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  Agency
                </span>
              </div>
              <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
            </CommandItem>
          )}

          {subAccounts.map((sub) => (
            <CommandItem
              key={sub.id}
              value={`subaccount-${sub.name}`}
              onSelect={() => navigate(`/subaccount/${sub.id}`)}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{sub.name}</span>
              </div>
              <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
            </CommandItem>
          ))}
        </CommandGroup>

        {canManageAgency && onCreateSubaccount && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem
                value="action-create-subaccount"
                onSelect={() => {
                  setCommandOpen(false);
                  onCreateSubaccount();
                }}
                className="flex items-center gap-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5 text-primary" />
                <span>Create new sub account</span>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
