"use client";

import TicketForm from "@/components/forms/TicketForm";
import CustomModal from "@/components/global/CustomModal";
import TagComponent from "@/components/global/Tag";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { deleteTicket, saveActivityLogsNotification } from "@/lib/queries";
import { TicketWithTags } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Contact2,
  Edit,
  Link2,
  MoreHorizontalIcon,
  Trash,
  User2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";

const USD_FORMATTER = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

function getInitials(name?: string | null) {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

type Props = {
  setAllTickets: Dispatch<SetStateAction<TicketWithTags>>;
  ticket: TicketWithTags[0];
  subaccountId: string;
  allTickets: TicketWithTags;
  index: number;
};

const PipelineTicket = ({
  allTickets,
  setAllTickets,
  subaccountId,
  ticket,
}: Props) => {
  const router = useRouter();
  const { setOpen } = useModal();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `ticket:${ticket.id}`,
    data: { type: "ticket", ticket, laneId: ticket.laneId },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const editNewTicket = (updated: TicketWithTags[0]) => {
    setAllTickets((tickets) =>
      tickets.map((t) => (t.id === updated.id ? updated : t))
    );
  };

  const handleClickEdit = async () => {
    setOpen(
      <CustomModal title="Update Ticket Details" subheading="">
        <TicketForm
          getNewTicket={editNewTicket}
          laneId={ticket.laneId}
          subaccountId={subaccountId}
        />
      </CustomModal>,
      async () => ({ ticket })
    );
  };

  const handleDeleteTicket = async () => {
    try {
      setAllTickets((tickets) => tickets.filter((t) => t.id !== ticket.id));
      const response = await deleteTicket(ticket.id);
      toast.success("Deleted ticket from lane.");
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Deleted a ticket | ${response?.name}`,
        subAccountId: subaccountId,
      });
      router.refresh();
    } catch (error) {
      toast.error("Could not delete the ticket.");
      console.error(error);
    }
  };

  const createdLabel = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleDateString()
    : "";

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      data-ticket-id={ticket.id}
    >
      <AlertDialog>
        <DropdownMenu>
          <Card className="my-3 bg-card shadow-none transition-all hover:border-primary/40">
            <CardHeader className="p-3 space-y-2">
              <CardTitle className="flex items-center justify-between gap-2 text-sm font-medium">
                <span className="truncate">{ticket.name}</span>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Ticket options"
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <MoreHorizontalIcon className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">
                {createdLabel}
              </span>
              {ticket.Tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {ticket.Tags.map((tag) => (
                    <TagComponent
                      key={tag.id}
                      title={tag.name}
                      colorName={tag.color}
                    />
                  ))}
                </div>
              )}
              {ticket.description && (
                <CardDescription className="line-clamp-2 text-xs">
                  {ticket.description}
                </CardDescription>
              )}
              {ticket.Customer && (
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <div className="flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-muted-foreground transition-colors hover:bg-muted">
                      <Link2 className="h-3.5 w-3.5" />
                      <span className="text-[11px] font-medium">
                        {ticket.Customer.name}
                      </span>
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent side="right" className="w-fit">
                    <div className="flex justify-between space-x-3">
                      <Avatar>
                        <AvatarImage />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {getInitials(ticket.Customer.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold">
                          {ticket.Customer.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {ticket.Customer.email}
                        </p>
                        <div className="flex items-center pt-1">
                          <Contact2 className="mr-1.5 h-3.5 w-3.5 opacity-70" />
                          <span className="text-[11px] text-muted-foreground">
                            Joined{" "}
                            {new Date(
                              ticket.Customer.createdAt
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              )}
            </CardHeader>
            <CardFooter className="m-0 flex items-center justify-between border-t border-border/60 p-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar className="h-7 w-7">
                  <AvatarImage
                    alt={ticket.Assigned?.name || "Assignee"}
                    src={ticket.Assigned?.avatarUrl}
                  />
                  <AvatarFallback className="bg-primary text-[11px] text-primary-foreground">
                    {ticket.Assigned?.name ? (
                      getInitials(ticket.Assigned.name)
                    ) : (
                      <User2 size={13} />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <span className="text-[10px] text-muted-foreground">
                    {ticket.assignedUserId ? "Assigned to" : "Unassigned"}
                  </span>
                  {ticket.assignedUserId && (
                    <span className="truncate text-xs text-foreground">
                      {ticket.Assigned?.name}
                    </span>
                  )}
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">
                {!!ticket.value && USD_FORMATTER.format(+ticket.value)}
              </span>
            </CardFooter>
            <DropdownMenuContent>
              <DropdownMenuLabel>Options</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={handleClickEdit}
              >
                <Edit size={15} />
                Edit Ticket
              </DropdownMenuItem>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="flex items-center gap-2 text-destructive">
                  <Trash size={15} />
                  Delete Ticket
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </Card>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this ticket?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete &ldquo;
                {ticket.name}&rdquo; from this pipeline.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground"
                onClick={handleDeleteTicket}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </DropdownMenu>
      </AlertDialog>
    </div>
  );
};

export default PipelineTicket;
