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
import { Bell, ChevronRight, Menu, Search } from "lucide-react";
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
  const { setMobileOpen, setCommandOpen } = useSidebar();
  const pathname = usePathname();

  const breadcrumb = useMemo(() => {
    if (!pathname) return { scope: "Workspace", section: "Dashboard" };
    const segments = pathname.split("/").filter(Boolean);
    const scope = segments[0] === "subaccount" ? "Subaccount" : "Agency";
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
        "sticky top-0 z-20 flex h-13 shrink-0 items-center justify-between gap-4 border-b border-border/70 bg-card/90 px-4 py-2.5 backdrop-blur-md",
        className
      )}
    >
      {/* Left: Mobile drawer trigger + breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {breadcrumb.scope}
          </span>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground/40" />
          <span className="truncate font-medium text-foreground">
            {breadcrumb.section}
          </span>
        </div>
      </div>

      {/* Right: Command palette trigger, Notifications, Theme, User */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="hidden sm:inline-flex h-8 items-center gap-2 rounded-lg border border-border/70 bg-background/70 px-2.5 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Quick jump...</span>
          <kbd className="ml-2 rounded border border-border/80 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/70 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
              {hasNotifications && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md border-l border-border/70 bg-card overflow-y-auto">
            <SheetHeader className="text-left pb-4 border-b border-border/60">
              <SheetTitle className="text-base font-semibold">
                Activity & Notifications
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

            <div className="mt-4 space-y-2.5">
              {allNotifications?.map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/50 p-3 transition-colors hover:bg-muted/30"
                >
                  <Avatar className="h-8 w-8 shrink-0 border border-border/60">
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
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              {!hasNotifications && (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  All caught up. No notifications yet.
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <ModeToggle />
        <div className="pl-0.5">
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default InfoBar;
