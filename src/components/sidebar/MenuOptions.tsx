"use client";

import {
  Agency,
  AgencySidebarOption,
  SubAccount,
  SubAccountSidebarOption,
} from "@prisma/client";
import React, { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  ClipboardCheck,
  Compass,
  Contact,
  Cpu,
  CreditCard,
  Database,
  Flag,
  GitBranch,
  Headphones,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  Link2,
  Lock,
  MessageSquare,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Power,
  Receipt,
  Rocket,
  Send,
  Settings,
  Shield,
  Sliders,
  Star,
  Users,
  Video,
  Wallet,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useModal } from "@/providers/ModalProvider";
import CustomModal from "../global/CustomModal";
import SubAccountDetails from "../forms/SubaccountDetails";
import CommandPalette from "../global/CommandPalette";
import { useSidebar } from "./SidebarProvider";

type SidebarItem = AgencySidebarOption | SubAccountSidebarOption;

type Props = {
  type: "agency" | "subaccount";
  subAccounts: SubAccount[];
  sidebarOpt: SidebarItem[];
  sidebarLogo: string;
  details: Agency | SubAccount;
  user: any;
  id: string;
};

const ICON_MAP: Record<string, LucideIcon> = {
  category: LayoutDashboard,
  clipboardIcon: Rocket,
  payment: CreditCard,
  settings: Settings,
  person: Building2,
  shield: Users,
  pipelines: GitBranch,
  database: ImageIcon,
  chip: Cpu,
  flag: Flag,
  chart: BarChart3,
  calendar: Calendar,
  check: CheckCircle2,
  compass: Compass,
  home: Home,
  info: Info,
  link: Link2,
  lock: Lock,
  messages: MessageSquare,
  notification: Bell,
  power: Power,
  receipt: Receipt,
  star: Star,
  tune: Sliders,
  videorecorder: Video,
  wallet: Wallet,
  warning: AlertTriangle,
  headphone: Headphones,
  send: Send,
  contact: Contact,
};

type NavGroupConfig = {
  label: string;
  names: string[];
};

const AGENCY_GROUPS: NavGroupConfig[] = [
  { label: "Overview", names: ["Dashboard", "Launchpad"] },
  { label: "Workspace", names: ["Sub Accounts", "Team"] },
  { label: "Configuration", names: ["Billing", "Settings"] },
];

const SUBACCOUNT_GROUPS: NavGroupConfig[] = [
  { label: "Overview", names: ["Dashboard", "Launchpad"] },
  { label: "Build", names: ["Funnels", "Media"] },
  { label: "CRM", names: ["Pipelines", "Contacts", "Automations"] },
  { label: "Configuration", names: ["Settings"] },
];

const ROLE_LABELS: Record<string, string> = {
  AGENCY_OWNER: "Owner",
  AGENCY_ADMIN: "Admin",
  SUBACCOUNT_USER: "Member",
  SUBACCOUNT_GUEST: "Guest",
};

function getItemIcon(item: SidebarItem): LucideIcon {
  if (item.name === "Funnels") return GitBranch;
  if (item.name === "Media") return ImageIcon;
  if (item.name === "Contacts") return Contact;
  if (item.name === "Launchpad") return Rocket;
  if (item.name === "Dashboard") return LayoutDashboard;
  if (item.name === "Sub Accounts") return Building2;
  if (item.name === "Team") return Users;
  return ICON_MAP[item.icon] || ClipboardCheck;
}

function WorkspaceAvatar({
  src,
  name,
  size = "md",
}: {
  src?: string | null;
  name: string;
  size?: "sm" | "md";
}) {
  const dims = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md border border-border/70 bg-muted/50 flex items-center justify-center",
        dims
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes="28px"
          className="object-contain p-0.5"
        />
      ) : (
        <span className="text-[11px] font-semibold text-foreground/80">
          {name?.slice(0, 2).toUpperCase() || "PR"}
        </span>
      )}
    </div>
  );
}

const MenuOptions = ({
  type,
  details,
  id,
  sidebarLogo,
  sidebarOpt,
  subAccounts,
  user,
}: Props) => {
  const { setOpen } = useModal();
  const { isCollapsed, toggleCollapse, isMobileOpen, setMobileOpen } =
    useSidebar();
  const pathname = usePathname();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const isAgencyAdminOrOwner =
    user?.role === "AGENCY_OWNER" || user?.role === "AGENCY_ADMIN";

  const rootHref = type === "agency" ? `/agency/${id}` : `/subaccount/${id}`;

  const groupedNav = useMemo(() => {
    const config = type === "agency" ? AGENCY_GROUPS : SUBACCOUNT_GROUPS;
    const usedIds = new Set<string>();

    const groups = config
      .map((group) => {
        const items = group.names
          .map((name) =>
            sidebarOpt.find(
              (opt) => opt.name.toLowerCase() === name.toLowerCase()
            )
          )
          .filter((opt): opt is SidebarItem => {
            if (!opt) return false;
            usedIds.add(opt.id);
            return true;
          });
        return { label: group.label, items };
      })
      .filter((g) => g.items.length > 0);

    const remaining = sidebarOpt.filter((opt) => !usedIds.has(opt.id));
    if (remaining.length > 0) {
      groups.push({ label: "Other", items: remaining });
    }
    return groups;
  }, [sidebarOpt, type]);

  const isLinkActive = (link: string) => {
    if (!pathname) return false;
    const normalizedPath = pathname.replace(/\/$/, "");
    const normalizedLink = link.replace(/\/$/, "");
    if (normalizedLink === rootHref) {
      return normalizedPath === normalizedLink;
    }
    return (
      normalizedPath === normalizedLink ||
      normalizedPath.startsWith(`${normalizedLink}/`)
    );
  };

  const handleCreateSubaccount = () => {
    setSwitcherOpen(false);
    setMobileOpen(false);
    setOpen(
      <CustomModal
        title="Create A Subaccount"
        subheading="You can switch between your agency account and the subaccount from the sidebar"
      >
        <SubAccountDetails
          agencyDetails={user?.Agency as Agency}
          userId={user?.id as string}
          userName={user?.name}
        />
      </CustomModal>
    );
  };

  const renderSidebarBody = (collapsed: boolean, isMobile = false) => {
    const layoutGroupId = isMobile
      ? "sidebar-active-mobile"
      : "sidebar-active-desktop";

    return (
      <div className="flex h-full flex-col">
        {/* Top Workspace Switcher */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-border/60",
            collapsed ? "justify-center px-2" : "px-3"
          )}
        >
          <Popover open={switcherOpen} onOpenChange={setSwitcherOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Switch workspace"
                    className={cn(
                      "group flex items-center rounded-md text-left transition-colors duration-150",
                      "hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      collapsed
                        ? "h-10 w-10 justify-center"
                        : "h-10 w-full justify-between gap-2 px-2"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <WorkspaceAvatar src={sidebarLogo} name={details.name} />
                      {!collapsed && (
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[13px] font-medium leading-tight text-foreground">
                            {details.name}
                          </span>
                          <span className="truncate text-[11px] leading-tight text-muted-foreground">
                            {type === "agency" ? "Agency" : "Subaccount"}
                          </span>
                        </div>
                      )}
                    </div>
                    {!collapsed && (
                      <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70 transition-colors group-hover:text-foreground" />
                    )}
                  </button>
                </PopoverTrigger>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={10}>
                  <p className="font-medium">{details.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Switch workspace
                  </p>
                </TooltipContent>
              )}
            </Tooltip>

            <PopoverContent
              align="start"
              side={collapsed ? "right" : "bottom"}
              sideOffset={8}
              className="w-[264px] p-0 border-border/70 bg-popover/95 backdrop-blur-xl shadow-xl z-[200]"
            >
              <Command className="bg-transparent">
                <CommandInput
                  placeholder="Switch workspace..."
                  className="h-9 text-xs"
                />
                <CommandList className="max-h-[260px] p-1">
                  <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
                    No workspaces found.
                  </CommandEmpty>

                  {isAgencyAdminOrOwner && user?.Agency && (
                    <CommandGroup
                      heading="Agency"
                      className="[&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground/70"
                    >
                      <CommandItem
                        value={`agency-${user.Agency.name}`}
                        className="p-0 aria-selected:bg-muted/70 rounded-md"
                      >
                        <Link
                          href={`/agency/${user.Agency.id}`}
                          onClick={() => {
                            setSwitcherOpen(false);
                            setMobileOpen(false);
                          }}
                          className="flex w-full items-center justify-between gap-2 px-2 py-1.5"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <WorkspaceAvatar
                              src={user.Agency.agencyLogo}
                              name={user.Agency.name}
                              size="sm"
                            />
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-[13px] font-medium text-foreground">
                                {user.Agency.name}
                              </span>
                              <span className="truncate text-[11px] text-muted-foreground">
                                {user.Agency.address}
                              </span>
                            </div>
                          </div>
                          {type === "agency" && id === user.Agency.id && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                          )}
                        </Link>
                      </CommandItem>
                    </CommandGroup>
                  )}

                  <CommandGroup
                    heading="Sub Accounts"
                    className="[&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground/70"
                  >
                    {subAccounts.length > 0 ? (
                      subAccounts.map((subaccount) => {
                        const isCurrent =
                          type === "subaccount" && id === subaccount.id;
                        return (
                          <CommandItem
                            key={subaccount.id}
                            value={`subaccount-${subaccount.name}`}
                            className="p-0 aria-selected:bg-muted/70 rounded-md"
                          >
                            <Link
                              href={`/subaccount/${subaccount.id}`}
                              onClick={() => {
                                setSwitcherOpen(false);
                                setMobileOpen(false);
                              }}
                              className="flex w-full items-center justify-between gap-2 px-2 py-1.5"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <WorkspaceAvatar
                                  src={subaccount.subAccountLogo}
                                  name={subaccount.name}
                                  size="sm"
                                />
                                <div className="flex min-w-0 flex-col">
                                  <span className="truncate text-[13px] font-medium text-foreground">
                                    {subaccount.name}
                                  </span>
                                  <span className="truncate text-[11px] text-muted-foreground">
                                    {subaccount.address}
                                  </span>
                                </div>
                              </div>
                              {isCurrent && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                              )}
                            </Link>
                          </CommandItem>
                        );
                      })
                    ) : (
                      <p className="px-2 py-2 text-xs text-muted-foreground">
                        No sub accounts yet.
                      </p>
                    )}
                  </CommandGroup>
                </CommandList>

                {isAgencyAdminOrOwner && (
                  <div className="border-t border-border/60 p-1.5">
                    <button
                      type="button"
                      onClick={handleCreateSubaccount}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create Sub Account
                    </button>
                  </div>
                )}
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {/* Quick return to Agency when inside a Subaccount */}
        {type === "subaccount" && isAgencyAdminOrOwner && user?.Agency && (
          <div
            className={cn(
              "border-b border-border/50 py-2",
              collapsed ? "px-2" : "px-3"
            )}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={`/agency/${user.Agency.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center rounded-md text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
                    collapsed
                      ? "h-8 w-full justify-center"
                      : "h-8 gap-2 px-2"
                  )}
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  {!collapsed && (
                    <span className="truncate">Back to {user.Agency.name}</span>
                  )}
                </Link>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={10}>
                  Back to {user.Agency.name}
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        )}

        {/* Grouped Navigation */}
        <nav
          aria-label="Workspace navigation"
          className={cn(
            "flex-1 overflow-y-auto py-3 space-y-4",
            collapsed ? "px-2" : "px-3"
          )}
        >
          {groupedNav.map((group, groupIndex) => (
            <div key={group.label} className="space-y-0.5">
              {!collapsed ? (
                <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                  {group.label}
                </p>
              ) : (
                groupIndex > 0 && (
                  <div className="mx-2 my-2 h-px bg-border/50" />
                )
              )}

              {group.items.map((item) => {
                const Icon = getItemIcon(item);
                const active = isLinkActive(item.link);

                const linkEl = (
                  <Link
                    key={item.id}
                    href={item.link}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center rounded-md text-[13px] font-medium transition-colors duration-150",
                      "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      collapsed
                        ? "h-9 w-full justify-center"
                        : "h-8 gap-2.5 px-2.5",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={layoutGroupId}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-md bg-muted/85 dark:bg-white/[0.08] border border-border/60"
                      />
                    )}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-primary"
                      />
                    )}
                    <Icon
                      strokeWidth={1.75}
                      className={cn(
                        "relative z-10 h-4 w-4 shrink-0 transition-colors",
                        active
                          ? "text-primary"
                          : "text-muted-foreground/80 group-hover:text-foreground"
                      )}
                    />
                    {!collapsed && (
                      <span className="relative z-10 truncate">{item.name}</span>
                    )}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right" sideOffset={10}>
                        {item.name}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return linkEl;
              })}
            </div>
          ))}
        </nav>

        {/* Footer Strip */}
        <div
          className={cn(
            "shrink-0 border-t border-border/60 py-2.5",
            collapsed
              ? "flex justify-center px-2"
              : "flex items-center justify-between px-3"
          )}
        >
          {!collapsed && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500/80" />
              <span className="truncate text-[11px] font-medium text-muted-foreground">
                {ROLE_LABELS[user?.role] || "Member"}
              </span>
            </div>
          )}

          {!isMobile && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleCollapse}
                  aria-label={
                    collapsed ? "Expand sidebar" : "Collapse sidebar"
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {collapsed ? (
                    <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side={collapsed ? "right" : "top"} sideOffset={8}>
                <span>{collapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
                <kbd className="ml-2 rounded border border-border bg-muted px-1 py-0.5 text-[10px] font-mono text-muted-foreground">
                  ⌘B
                </kbd>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <CommandPalette
        type={type}
        sidebarOpt={sidebarOpt}
        subAccounts={subAccounts}
        agency={user?.Agency}
        canManageAgency={isAgencyAdminOrOwner}
        onCreateSubaccount={handleCreateSubaccount}
      />

      {/* Desktop Obsidian Rail */}
      <aside
        className={cn(
          "hidden md:flex fixed inset-y-0 left-0 z-30 flex-col bg-background select-none transition-[width] duration-200 ease-out",
          isCollapsed ? "w-[68px]" : "w-[256px]"
        )}
      >
        {renderSidebarBody(isCollapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showX={false}
          className="w-[272px] p-0 border-r border-border/70 bg-background md:hidden"
        >
          <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
          {renderSidebarBody(false, true)}
        </SheetContent>
      </Sheet>
    </>
  );
};

export default MenuOptions;
