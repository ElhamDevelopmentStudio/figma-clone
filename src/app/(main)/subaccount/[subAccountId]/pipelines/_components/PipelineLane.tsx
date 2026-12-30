"use client";

import CreateLaneForm from "@/components/forms/LaneForm";
import TicketForm from "@/components/forms/TicketForm";
import CustomModal from "@/components/global/CustomModal";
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
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteLane, saveActivityLogsNotification } from "@/lib/queries";
import { LaneDetails, TicketWithTags } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Edit, MoreVertical, Plus, PlusCircleIcon, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { Dispatch, SetStateAction, useMemo } from "react";
import PipelineTicket from "./PipelineTicket";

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

interface PipelineLaneProps {
  setAllTickets: Dispatch<SetStateAction<TicketWithTags>>;
  allTickets: TicketWithTags;
  tickets: TicketWithTags;
  pipelineId: string;
  laneDetails: LaneDetails;
  subaccountId: string;
  index: number;
}

const PipelineLane: React.FC<PipelineLaneProps> = ({
  setAllTickets,
  tickets,
  pipelineId,
  laneDetails,
  subaccountId,
  allTickets,
  index,
}) => {
  const { setOpen } = useModal();
  const router = useRouter();

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `lane:${laneDetails.id}`,
    data: { type: "lane", lane: laneDetails },
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `lane-drop:${laneDetails.id}`,
    data: { type: "lane", laneId: laneDetails.id },
  });

  const laneStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const laneAmt = useMemo(
    () => tickets.reduce((sum, ticket) => sum + (Number(ticket?.value) || 0), 0),
    [tickets]
  );

  const laneColor = LANE_COLORS[index % LANE_COLORS.length];

  const addNewTicket = (ticket: TicketWithTags[0]) => {
    setAllTickets((prev) => [...prev, ticket]);
    router.refresh();
  };

  const handleCreateTicket = () => {
    setOpen(
      <CustomModal
        title="Create A Ticket"
        subheading="Tickets are a great way to keep track of tasks"
      >
        <TicketForm
          getNewTicket={addNewTicket}
          laneId={laneDetails.id}
          subaccountId={subaccountId}
        />
      </CustomModal>
    );
  };

  const handleEditLane = () => {
    setOpen(
      <CustomModal title="Edit Lane Details" subheading="">
        <CreateLaneForm pipelineId={pipelineId} defaultData={laneDetails} />
      </CustomModal>
    );
  };

  const handleDeleteLane = async () => {
    try {
      const response = await deleteLane(laneDetails.id);
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Deleted a lane | ${response?.name}`,
        subAccountId: subaccountId,
      });
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div ref={setSortableRef} style={laneStyle} className="h-full" data-lane-id={laneDetails.id}>
      <AlertDialog>
        <DropdownMenu>
          <div
            className={`relative flex h-[680px] w-[310px] flex-shrink-0 flex-col rounded-xl border bg-card/70 transition-colors ${
              isOver ? "border-primary/70 ring-1 ring-primary/30" : "border-border/60"
            }`}
          >
            {/* Lane Header (drag handle) */}
            <div
              {...attributes}
              {...listeners}
              className="flex h-12 shrink-0 cursor-grab items-center justify-between gap-2 border-b border-border/60 bg-card/95 px-3 rounded-t-xl"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: laneColor }}
                />
                <span className="truncate text-[13px] font-medium text-foreground">
                  {laneDetails.name}
                </span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {tickets.length}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="border-border/60 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground tabular-nums"
                >
                  {USD_FORMATTER.format(laneAmt)}
                </Badge>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Lane actions"
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuTrigger>
              </div>
            </div>

            {/* Scrollable Ticket List */}
            <div
              ref={setDroppableRef}
              className="flex-1 overflow-y-auto px-3 py-1"
              data-lane-scroll="true"
            >
              <SortableContext
                items={tickets.map((t) => `ticket:${t.id}`)}
                strategy={verticalListSortingStrategy}
              >
                {tickets.map((ticket, idx) => (
                  <PipelineTicket
                    allTickets={allTickets}
                    setAllTickets={setAllTickets}
                    subaccountId={subaccountId}
                    ticket={ticket}
                    key={ticket.id}
                    index={idx}
                  />
                ))}
              </SortableContext>
            </div>

            {/* Quick Add Ticket Footer */}
            <div className="shrink-0 border-t border-border/50 p-2">
              <button
                type="button"
                onClick={handleCreateTicket}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Ticket
              </button>
            </div>

            <DropdownMenuContent>
              <DropdownMenuLabel>Options</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={handleEditLane}
              >
                <Edit size={15} />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={handleCreateTicket}
              >
                <PlusCircleIcon size={15} />
                Create Ticket
              </DropdownMenuItem>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="flex items-center gap-2 text-destructive">
                  <Trash size={15} />
                  Delete
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </div>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete lane &ldquo;{laneDetails.name}&rdquo;?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this
                lane and all tickets inside it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex items-center">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground"
                onClick={handleDeleteLane}
              >
                Delete Lane
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </DropdownMenu>
      </AlertDialog>
    </div>
  );
};

export default PipelineLane;
