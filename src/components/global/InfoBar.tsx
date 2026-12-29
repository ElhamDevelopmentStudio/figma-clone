"use client";

import { NotificationWithUser } from "@/lib/types";
import { UserButton } from "@clerk/nextjs";
import React, { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { Bell, ChevronRight, Menu } from "lucide-react";
import { Role } from "@prisma/client";
import { Card } from "../ui/card";
import { Switch } from "../ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ModeToggle } from "./mode-toggle";
import { useSidebar } from "../sidebar/SidebarProvider";

type Props = {
  notifications: NotificationWithUser | [];
  role?: Role;
  className?: string;
  subAccountId?: string;
};

const ROUTE_LABELS: Record<string, string> = {
  launchpad: "Launchpad",
  billing: "Billing",
  settings: "Settings",
  "all-subaccounts": "Sub Accounts",
  team: "Team",
  funnels: "Funnels",
  media: "Media",
  pipelines: "Pipelines",
  contacts: "Contacts",
  automations: "Automations",
  editor: "Editor",
};

const InfoBar = ({ notifications, subAccountId, className, role }: Props) => {
  const [allNotifications, setAllNotifications] = useState(notifications);
  const [showAll, setShowAll] = useState(true);
  const { isCollapsed, setMobileOpen } = useSidebar();
  const pathname = usePathname();

  const breadcrumb = useMemo(() => {
    if (!pathname) return { scope: "Workspace", section: "Dashboard" };
    const segments = pathname.split("/").filter(Boolean);
    const scope = segments[0] === "subaccount" ? "Subaccount" : "Agency";
    // segments[1] is the agencyId or subAccountId; segments[2] is the section
    const rawSection = segments[2];
    const section = rawSection
      ? ROUTE_LABELS[rawSection] ||
        rawSection.charAt(0).toUpperCase() + rawSection.slice(1)
      : "Dashboard";
    return { scope, section };
  }, [pathname]);

  const handleClick = () => {
    if (!showAll) {
      setAllNotifications(notifications);
    } else {
      if (notifications?.length !== 0) {
        setAllNotifications(
          notifications?.filter((item) => item.subAccountId === subAccountId) ??
            []
        );
      }
    }
    setShowAll((prev) => !prev);
  };

  const hasNotifications = (allNotifications?.length ?? 0) > 0;

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-[20] h-14 border-b border-border/60 bg-background/80 backdrop-blur-md px-4 flex items-center justify-between gap-4 transition-[left] duration-200 ease-out",
        isCollapsed ? "md:left-[64px]" : "md:left-[256px]",
        className
      )}
    >
      {/* Left: Mobile menu trigger + live breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="md:hidden flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-card/80 text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden sm:inline text-muted-foreground">
            {breadcrumb.scope}
          </span>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="truncate font-medium text-foreground">
            {breadcrumb.section}
          </span>
        </div>
      </div>

      {/* Right: Notifications, Theme Toggle, User */}
      <div className="flex items-center gap-2">
        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-card/60 text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              {hasNotifications && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md border-l border-border/60 bg-card/95 backdrop-blur-xl overflow-y-auto">
            <SheetHeader className="text-left pb-4 border-b border-border/60">
              <SheetTitle className="text-base font-semibold">
                Notifications
              </SheetTitle>
              <SheetDescription asChild>
                <div>
                  {(role === "AGENCY_ADMIN" || role === "AGENCY_OWNER") &&
                    subAccountId && (
                      <Card className="mt-3 flex items-center justify-between p-3 text-xs font-medium text-foreground border-border/60 bg-muted/30">
                        <span>Current Subaccount only</span>
                        <Switch onCheckedChange={handleClick} />
                      </Card>
                    )}
                </div>
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 space-y-3">
              {allNotifications?.map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/20 p-3 transition-colors hover:bg-muted/40"
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage
                      src={notification.User.avatarUrl}
                      alt={notification.User.name}
                    />
                    <AvatarFallback className="bg-primary/15 text-primary text-xs font-medium">
                      {notification.User.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-xs leading-relaxed">
                      <span className="font-semibold text-foreground">
                        {notification.notification.split("|")[0]}
                      </span>
                      <span className="text-muted-foreground">
                        {notification.notification.split("|")[1]}
                      </span>
                      <span className="font-semibold text-foreground">
                        {notification.notification.split("|")[2]}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              {!hasNotifications && (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  You&apos;re all caught up — no notifications yet.
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <ModeToggle />
        <div className="pl-1">
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default InfoBar;
