import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { db } from "@/lib/db";
import { SubAccount, Contact, Ticket } from "@prisma/client";
import { format } from "date-fns/format";
import React from "react";
import CreateContactButton from "./_components/CreateContactButton";
import ContactsDirectory from "./_components/ContactsDirectory";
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

  const rows = allContacts.map((contact) => {
    const totalValue = formatTotal(contact.Ticket);
    return {
      id: contact.id,
      name: contact.name,
      email: contact.email,
      createdAt: format(contact.createdAt, "dd MMM yyyy"),
      totalValue,
      isActive: totalValue !== "$0.00",
      ticketCount: contact.Ticket.length,
    };
  });

  return (
    <BlurPage>
      <PageContainer className="pb-12">
        <PageHeader
          title="Contacts"
          description="Search, filter, and inspect leads and paying customers."
          actions={<CreateContactButton subAccountId={params.subAccountId} />}
        />
        <ContactsDirectory
          contacts={rows}
          subAccountId={params.subAccountId}
        />
      </PageContainer>
    </BlurPage>
  );
};

export default ContactPage;

export const metadata = constructMetadata({
  title: "Contacts - Projex",
});
