"use client";

import LaneForm from "@/components/forms/LaneForm";
import TicketForm from "@/components/forms/TicketForm";
import CustomModal from "@/components/global/CustomModal";
import { Button } from "@/components/ui/button";
import { triggerSubaccountAutomationsAction } from "@/lib/automations/actions";
import {
  LaneDetails,
  PipelineDetailsWithLanesCardsTagsTickets,
  TicketAndTags,
} from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Lane, Ticket } from "@prisma/client";
import { Flag, Kanban, List, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import PipelineLane from "./PipelineLane";

type Props = {
  lanes: LaneDetails[];
  pipelineId: string;
  subaccountId: string;
  pipelineDetails: PipelineDetailsWithLanesCardsTagsTickets;
  updateLanesOrder: (lanes: Lane[]) => Promise<void>;
  updateTicketsOrder: (tickets: Ticket[]) => Promise<void>;
};

const USD_FORMATTER = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

const LANE_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
];

const PipelineView = ({
  lanes,
  pipelineDetails,
  pipelineId,
  subaccountId,
  updateLanesOrder,
  updateTicketsOrder,
}: Props) => {
  const { setOpen } = useModal();
  const router = useRouter();
  const [allLanes, setAllLanes] = useState<LaneDetails[]>(lanes);
  const [displayMode, setDisplayMode] = useState<"board" | "list">("board");
  const [laneFilter, setLaneFilter] = useState<string>("all");

  const [allTickets, setAllTickets] = useState<TicketAndTags[]>(() =>
    lanes.flatMap((item) => item.Tickets)
  );

  useEffect(() => {
    setAllLanes(lanes);
    setAllTickets(lanes.flatMap((item) => item.Tickets));
  }, [lanes]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const totalPipelineValue = useMemo(() => {
    return allLanes.reduce(
      (sum, lane) =>
        sum +
        lane.Tickets.reduce((tSum, t) => tSum + (Number(t.value) || 0), 0),
      0
    );
  }, [allLanes]);

  const listRows = useMemo(() => {
    return allLanes
      .filter((lane) => laneFilter === "all" || lane.id === laneFilter)
      .flatMap((lane, laneIdx) =>
        lane.Tickets.map((ticket) => ({
          ticket,
          laneName: lane.name,
          laneColor: LANE_COLORS[laneIdx % LANE_COLORS.length],
        }))
      );
  }, [allLanes, laneFilter]);

  const handleAddLane = () => {
    setOpen(
      <CustomModal
        title="Create A Lane"
        subheading="Lanes allow you to group tickets"
      >
        <LaneForm pipelineId={pipelineId} />
      </CustomModal>
    );
  };

  const handleOpenTicketModal = (ticket: TicketAndTags) => {
    setOpen(
      <CustomModal title="Update Ticket Details" subheading="">
        <TicketForm
          getNewTicket={() => router.refresh()}
          laneId={ticket.laneId}
          subaccountId={subaccountId}
        />
      </CustomModal>,
      async () => ({ ticket })
    );
  };

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    // 1. Lane reorder
    if (activeId.startsWith("lane:")) {
      const srcLaneId = activeId.replace("lane:", "");
      const dstLaneId = overId
        .replace("lane:", "")
        .replace("lane-drop:", "");
      const oldIdx = allLanes.findIndex((l) => l.id === srcLaneId);
      let newIdx = allLanes.findIndex((l) => l.id === dstLaneId);
      if (newIdx === -1 && overId.startsWith("ticket:")) {
        const ticketId = overId.replace("ticket:", "");
        newIdx = allLanes.findIndex((l) =>
          l.Tickets.some((t) => t.id === ticketId)
        );
      }
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

      const prevLanes = allLanes;
      const reordered = arrayMove(allLanes, oldIdx, newIdx).map((lane, idx) => ({
        ...lane,
        order: idx,
      }));
      setAllLanes(reordered);
      try {
        await updateLanesOrder(reordered);
      } catch {
        setAllLanes(prevLanes);
        toast.error("Failed to reorder lanes");
      }
      return;
    }

    // 2. Ticket reorder / cross-lane move
    if (activeId.startsWith("ticket:")) {
      const ticketId = activeId.replace("ticket:", "");
      const originLaneIdx = allLanes.findIndex((l) =>
        l.Tickets.some((t) => t.id === ticketId)
      );
      if (originLaneIdx === -1) return;

      let destLaneIdx = -1;
      let destTicketIdx = -1;

      if (overId.startsWith("ticket:")) {
        const overTicketId = overId.replace("ticket:", "");
        destLaneIdx = allLanes.findIndex((l) =>
          l.Tickets.some((t) => t.id === overTicketId)
        );
        if (destLaneIdx !== -1) {
          destTicketIdx = allLanes[destLaneIdx].Tickets.findIndex(
            (t) => t.id === overTicketId
          );
        }
      } else if (overId.startsWith("lane-drop:") || overId.startsWith("lane:")) {
        const dstLaneId = overId
          .replace("lane-drop:", "")
          .replace("lane:", "");
        destLaneIdx = allLanes.findIndex((l) => l.id === dstLaneId);
        if (destLaneIdx !== -1) {
          destTicketIdx = allLanes[destLaneIdx].Tickets.length;
        }
      }

      if (destLaneIdx === -1) return;

      const prevLanes = allLanes;
      const nextLanes = allLanes.map((l) => ({
        ...l,
        Tickets: [...l.Tickets],
      }));

      const originLane = nextLanes[originLaneIdx];
      const destLane = nextLanes[destLaneIdx];
      const srcIdx = originLane.Tickets.findIndex((t) => t.id === ticketId);
      if (srcIdx === -1) return;

      if (originLaneIdx === destLaneIdx) {
        const targetIdx = Math.min(destTicketIdx, originLane.Tickets.length - 1);
        if (srcIdx === targetIdx) return;
        originLane.Tickets = arrayMove(originLane.Tickets, srcIdx, targetIdx).map(
          (t, idx) => ({ ...t, order: idx })
        );
        setAllLanes(nextLanes);
        try {
          await updateTicketsOrder(originLane.Tickets);
        } catch {
          setAllLanes(prevLanes);
          toast.error("Failed to save ticket order");
        }
      } else {
        const [movedTicket] = originLane.Tickets.splice(srcIdx, 1);
        const updatedMoved = { ...movedTicket, laneId: destLane.id };
        const insertAt = Math.max(0, Math.min(destTicketIdx, destLane.Tickets.length));
        destLane.Tickets.splice(insertAt, 0, updatedMoved);

        originLane.Tickets = originLane.Tickets.map((t, idx) => ({
          ...t,
          order: idx,
        }));
        destLane.Tickets = destLane.Tickets.map((t, idx) => ({
          ...t,
          order: idx,
        }));

        setAllLanes(nextLanes);
        try {
          await updateTicketsOrder([...destLane.Tickets, ...originLane.Tickets]);
          // Fire TICKET_MOVED automations asynchronously
          triggerSubaccountAutomationsAction({
            subAccountId: subaccountId,
            triggerType: "TICKET_MOVED",
            payload: {
              ticketId: updatedMoved.id,
              ticketName: updatedMoved.name,
              value: Number(updatedMoved.value) || 0,
              fromLaneId: originLane.id,
              fromLaneName: originLane.name,
              toLaneId: destLane.id,
              toLaneName: destLane.name,
              customerEmail: updatedMoved.Customer?.email || "",
              customerName: updatedMoved.Customer?.name || "",
            },
          }).catch(() => {});
        } catch {
          setAllLanes(prevLanes);
          toast.error("Failed to move ticket");
        }
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={onDragEnd}
    >
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              {pipelineDetails?.name}
            </h1>
            <span className="rounded-full border border-border/70 bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {allLanes.length} lanes · {USD_FORMATTER.format(totalPipelineValue)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-border/80 bg-background p-0.5">
              <button
                type="button"
                onClick={() => setDisplayMode("board")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  displayMode === "board"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Kanban className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  displayMode === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>

            <Button
              size="sm"
              className="h-8 gap-1.5 px-3 text-xs"
              onClick={handleAddLane}
            >
              <Plus className="h-3.5 w-3.5" />
              New Lane
            </Button>
          </div>
        </div>

        {displayMode === "board" ? (
          <SortableContext
            items={allLanes.map((l) => `lane:${l.id}`)}
            strategy={horizontalListSortingStrategy}
          >
            <div className="flex items-start gap-4 overflow-x-auto pb-4">
              {allLanes.map((lane, index) => (
                <PipelineLane
                  allTickets={allTickets}
                  setAllTickets={setAllTickets}
                  subaccountId={subaccountId}
                  pipelineId={pipelineId}
                  tickets={lane.Tickets}
                  laneDetails={lane}
                  index={index}
                  key={lane.id}
                />
              ))}
            </div>
          </SortableContext>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLaneFilter("all")}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  laneFilter === "all"
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                All stages
              </button>
              {allLanes.map((lane, idx) => (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => setLaneFilter(lane.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                    laneFilter === lane.id
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: LANE_COLORS[idx % LANE_COLORS.length],
                    }}
                  />
                  {lane.name}
                </button>
              ))}
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/80 bg-background/60">
              {listRows.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {listRows.map(({ ticket, laneName, laneColor }) => (
                    <button
                      type="button"
                      key={ticket.id}
                      onClick={() => handleOpenTicketModal(ticket)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-xs transition-colors hover:bg-muted/30"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: laneColor }}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {ticket.name}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {ticket.Customer?.name || "Unassigned customer"} ·{" "}
                            {laneName}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-primary tabular-nums">
                        {USD_FORMATTER.format(Number(ticket.value) || 0)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  No deals in this view.
                </div>
              )}
            </div>
          </div>
        )}

        {allLanes.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/40 px-6 py-16 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-muted-foreground">
              <Flag className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No lanes yet</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Create your first lane to start organizing deals and tickets.
            </p>
            <Button
              size="sm"
              className="mt-4 h-8 gap-1.5 px-3 text-xs"
              onClick={handleAddLane}
            >
              <Plus className="h-3.5 w-3.5" />
              New Lane
            </Button>
          </div>
        )}
      </div>
    </DndContext>
  );
};

export default PipelineView;
