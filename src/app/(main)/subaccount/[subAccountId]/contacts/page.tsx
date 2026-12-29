import BlurPage from "@/components/global/BlurPage";
import {
  EmptyState,
  PageContainer,
  PageHeader,
} from "@/components/global/PageHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/lib/db";
import { SubAccount, Contact, Ticket } from "@prisma/client";
import { format } from "date-fns/format";
import { Users } from "lucide-react";
import React from "react";
import CreateContactButton from "./_components/CreateContactButton";
import { constructMetadata } from "@/lib/utils";

type Props = {
  params: Promise<{ subAccountId: string }>;
};

const ContactPage = async (props: Props) => {
  const params = await props.params;
  type subAccountWithContacts = SubAccount & {
    Contact: (Contact & { Ticket: Ticket[] })[];
  };

  const contacts = (await db.subAccount.findUnique({
    where: { id: params.subAccountId },
    include: {
      Contact: {
        include: {
          Ticket: {
            select: {
              value: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  })) as subAccountWithContacts | null;

  const allContacts = contacts?.Contact || [];

  const formatTotal = (tickets: Ticket[]) => {
    if (!tickets || !tickets.length) return "$0.00";
    const amount = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
    });

    const laneAmount = tickets.reduce(
      (sum, ticket) => sum + (Number(ticket?.value) || 0),
      0
    );

    return amount.format(laneAmount);
  };

  const allContactsWithTotals = allContacts.map((contact) => ({
    ...contact,
    totalValue: formatTotal(contact.Ticket),
  }));

  return (
    <BlurPage>
      <PageContainer className="pb-12">
        <PageHeader
          title="Contacts"
          description="Track leads, customers, and total associated pipeline value."
          actions={<CreateContactButton subAccountId={params.subAccountId} />}
        />

        {allContactsWithTotals.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-border/60 bg-card/80">
            <Table>
              <TableHeader>
                <TableRow className="border-border/60 hover:bg-transparent">
                  <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Contact
                  </TableHead>
                  <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Email
                  </TableHead>
                  <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="h-10 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Created
                  </TableHead>
                  <TableHead className="h-10 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Total Value
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allContactsWithTotals.map((contact) => {
                  const isActive = contact.totalValue !== "$0.00";
                  return (
                    <TableRow
                      key={contact.id}
                      className="border-border/50 transition-colors hover:bg-muted/30"
                    >
                      <TableCell className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border border-border/60">
                            <AvatarImage alt={contact.name} />
                            <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">
                              {contact.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-[13px] font-medium text-foreground">
                            {contact.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 text-xs text-muted-foreground">
                        {contact.email}
                      </TableCell>
                      <TableCell className="py-3">
                        {isActive ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/25 bg-emerald-500/10 text-[11px] font-medium text-emerald-500"
                          >
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-border/60 bg-muted/40 text-[11px] font-medium text-muted-foreground"
                          >
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="py-3 text-xs text-muted-foreground tabular-nums">
                        {format(contact.createdAt, "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="py-3 text-right text-[13px] font-medium tabular-nums">
                        {contact.totalValue}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No contacts yet"
            description="Add your first contact or capture leads automatically through funnel forms."
            action={<CreateContactButton subAccountId={params.subAccountId} />}
          />
        )}
      </PageContainer>
    </BlurPage>
  );
};

export default ContactPage;

export const metadata = constructMetadata({
  title: "Contacts - Projex",
});
