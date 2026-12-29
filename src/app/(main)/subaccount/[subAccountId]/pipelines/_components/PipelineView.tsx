"use client";

import LaneForm from "@/components/forms/LaneForm";
import CustomModal from "@/components/global/CustomModal";
import { Button } from "@/components/ui/button";
import {
  LaneDetails,
  PipelineDetailsWithLanesCardsTagsTickets,
  TicketAndTags,
} from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { Lane, Ticket } from "@prisma/client";
import { Flag, Kanban, List, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { DragDropContext, Droppable, DropResult } from "react-beautiful-dnd";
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
  const [allLanes, setAllLanes] = useState<LaneDetails[]>([]);
  const [displayMode, setDisplayMode] = useState<"board" | "list">("board");
  const [laneFilter, setLaneFilter] = useState<string>("all");

  const ticketsFromAllLanes: TicketAndTags[] = [];
  lanes.forEach((item) => {
    item.Tickets.forEach((i) => {
      ticketsFromAllLanes.push(i);
    });
  });
  const [allTickets, setAllTickets] = useState(ticketsFromAllLanes);

  useEffect(() => {
    setAllLanes(lanes);
  }, [lanes]);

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

  const onDragEnd = (dropResult: DropResult) => {
    const { destination, source, type } = dropResult;
    if (
      !destination ||
      (destination.droppableId === source.droppableId &&
        destination.index === source.index)
    ) {
      return;
    }

    switch (type) {
      case "lane": {
        const newLanes = [...allLanes]
          .toSpliced(source.index, 1)
          .toSpliced(destination.index, 0, allLanes[source.index])
          .map((lane, idx) => ({ ...lane, order: idx }));

        setAllLanes(newLanes);
        updateLanesOrder(newLanes);
        break;
      }

      case "ticket": {
        const newLanes = [...allLanes];
        const originLane = newLanes.find(
          (lane) => lane.id === source.droppableId
        );
        const destinationLane = newLanes.find(
          (lane) => lane.id === destination.droppableId
        );

        if (!originLane || !destinationLane) return;

        if (source.droppableId === destination.droppableId) {
          const newOrderedTickets = [...originLane.Tickets]
            .toSpliced(source.index, 1)
            .toSpliced(destination.index, 0, originLane.Tickets[source.index])
            .map((item, idx) => ({ ...item, order: idx }));
          originLane.Tickets = newOrderedTickets;
          setAllLanes(newLanes);
          updateTicketsOrder(newOrderedTickets);
          router.refresh();
        } else {
          const [currentTicket] = originLane.Tickets.splice(source.index, 1);
          originLane.Tickets.forEach((ticket, idx) => {
            ticket.order = idx;
          });
          destinationLane.Tickets.splice(destination.index, 0, {
            ...currentTicket,
            laneId: destination.droppableId,
          });
          destinationLane.Tickets.forEach((ticket, idx) => {
            ticket.order = idx;
          });
          setAllLanes(newLanes);
          updateTicketsOrder([
            ...destinationLane.Tickets,
            ...originLane.Tickets,
          ]);
          router.refresh();
        }
        break;
      }
    }
  };

  const fmtCurrency = (val: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
    }).format(val);

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              {pipelineDetails?.name}
            </h1>
            <span className="rounded-full border border-border/70 bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {allLanes.length} lanes · {fmtCurrency(totalPipelineValue)}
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
          <Droppable
            droppableId="lanes"
            type="lane"
            direction="horizontal"
            key="lanes"
          >
            {(provided) => (
              <div
                className="flex items-start gap-4 overflow-x-auto pb-4"
                {...provided.droppableProps}
                ref={provided.innerRef}
              >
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
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ) : (
          <div className="space-y-3">
            {/* Stage filter pills */}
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
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-xs hover:bg-muted/20"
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
                        {fmtCurrency(Number(ticket.value) || 0)}
                      </span>
                    </div>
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
    </DragDropContext>
  );
};

export default PipelineView;
