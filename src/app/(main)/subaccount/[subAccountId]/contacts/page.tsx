import BlurPage from "@/components/global/BlurPage";
import { PageContainer, PageHeader } from "@/components/global/PageHeader";
import { db } from "@/lib/db";
import { format } from "date-fns/format";
import React from "react";
import CreateContactButton from "./_components/CreateContactButton";
import ContactsDirectory from "./_components/ContactsDirectory";
import { constructMetadata } from "@/lib/utils";

type Props = {
  params: Promise<{ subAccountId: string }>;
};

const USD = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

const ContactPage = async (props: Props) => {
  const params = await props.params;

  const contacts = await db.contact.findMany({
    where: { subAccountId: params.subAccountId },
    include: {
      Ticket: {
        select: {
          id: true,
          name: true,
          value: true,
          createdAt: true,
          Lane: { select: { name: true, pipelineId: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const rows = contacts.map((contact) => {
    const totalNumeric = contact.Ticket.reduce(
      (sum, ticket) => sum + (Number(ticket?.value) || 0),
      0
    );
    return {
      id: contact.id,
      name: contact.name,
      email: contact.email,
      createdAt: format(contact.createdAt, "dd MMM yyyy"),
      totalValue: USD.format(totalNumeric),
      isActive: totalNumeric > 0,
      ticketCount: contact.Ticket.length,
      deals: contact.Ticket.map((t) => ({
        id: t.id,
        name: t.name,
        value: USD.format(Number(t.value) || 0),
        laneName: t.Lane?.name || "Pipeline",
        pipelineId: t.Lane?.pipelineId || "",
        createdAt: format(t.createdAt, "dd MMM yyyy"),
      })),
    };
  });

  return (
    <BlurPage>
      <PageContainer className="pb-12">
        <PageHeader
          title="Contacts"
          description="Search, edit, export, and inspect leads and paying customers."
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
