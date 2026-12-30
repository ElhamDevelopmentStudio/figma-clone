const { PrismaClient } = require("@prisma/client");

const db = new PrismaClient();

const SEED_IDS = {
  userId: "user_3O8xiUqR3gBKGzs5sBgdoeHG2KT",
  userEmail: "elena@northstarstudio.co",
  agencyId: "11111111-1111-4111-8111-111111111111",
  rivalAgencyId: "22222222-2222-4222-8222-222222222222",
  subAccountId: "33333333-3333-4333-8333-333333333333",
  rivalSubAccountId: "44444444-4444-4444-8444-444444444444",
  funnelId: "55555555-5555-4555-8555-555555555555",
  funnelPageId: "66666666-6666-4666-8666-666666666666",
  funnelPage2Id: "66666666-6666-4666-8666-666666666667",
  pipelineId: "77777777-7777-4777-8777-777777777777",
  lane1Id: "88888888-8888-4888-8888-888888888881",
  lane2Id: "88888888-8888-4888-8888-888888888882",
  ticket1Id: "99999999-9999-4999-8999-999999999991",
  ticket2Id: "99999999-9999-4999-8999-999999999992",
  contact1Id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
  rivalContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
  media1Id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
  automation1Id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
};

async function main() {
  // Primary Agency
  await db.agency.upsert({
    where: { id: SEED_IDS.agencyId },
    update: {},
    create: {
      id: SEED_IDS.agencyId,
      name: "Northstar Studio",
      agencyLogo: "/assets/demo/northstar-logo.svg",
      companyEmail: SEED_IDS.userEmail,
      companyPhone: "+1-555-0100",
      address: "100 Market St",
      city: "San Francisco",
      zipCode: "94105",
      state: "CA",
      country: "USA",
      goal: 10,
      SidebarOption: {
        create: [
          { name: "Dashboard", icon: "category", link: `/agency/${SEED_IDS.agencyId}` },
          { name: "Launchpad", icon: "clipboardIcon", link: `/agency/${SEED_IDS.agencyId}/launchpad` },
          { name: "Billing", icon: "payment", link: `/agency/${SEED_IDS.agencyId}/billing` },
          { name: "Settings", icon: "settings", link: `/agency/${SEED_IDS.agencyId}/settings` },
          { name: "Sub Accounts", icon: "person", link: `/agency/${SEED_IDS.agencyId}/all-subaccounts` },
          { name: "Team", icon: "shield", link: `/agency/${SEED_IDS.agencyId}/team` },
        ],
      },
    },
  });

  // Rival Agency (for cross-tenant isolation E2E tests)
  await db.agency.upsert({
    where: { id: SEED_IDS.rivalAgencyId },
    update: {},
    create: {
      id: SEED_IDS.rivalAgencyId,
      name: "Rival Agency",
      agencyLogo: "/assets/demo/alder-logo.svg",
      companyEmail: "owner@rivalagency.example",
      companyPhone: "+1-555-0199",
      address: "999 Rival Way",
      city: "Austin",
      zipCode: "78701",
      state: "TX",
      country: "USA",
      goal: 5,
    },
  });

  // Primary User (matches Clerk dev user Elena Vance)
  await db.user.upsert({
    where: { email: SEED_IDS.userEmail },
    update: {
      id: SEED_IDS.userId,
      role: "AGENCY_OWNER",
      agencyId: SEED_IDS.agencyId,
    },
    create: {
      id: SEED_IDS.userId,
      name: "Elena Vance",
      email: SEED_IDS.userEmail,
      avatarUrl: "/assets/demo/northstar-logo.svg",
      role: "AGENCY_OWNER",
      agencyId: SEED_IDS.agencyId,
    },
  });

  // Primary SubAccount
  await db.subAccount.upsert({
    where: { id: SEED_IDS.subAccountId },
    update: {},
    create: {
      id: SEED_IDS.subAccountId,
      name: "Helios Labs",
      subAccountLogo: "/assets/demo/helios-logo.svg",
      companyEmail: "team@helioslabs.example",
      companyPhone: "+1-555-0111",
      address: "200 Pine St",
      city: "Seattle",
      zipCode: "98101",
      state: "WA",
      country: "USA",
      agencyId: SEED_IDS.agencyId,
      SidebarOption: {
        create: [
          { name: "Dashboard", icon: "category", link: `/subaccount/${SEED_IDS.subAccountId}` },
          { name: "Launchpad", icon: "clipboardIcon", link: `/subaccount/${SEED_IDS.subAccountId}/launchpad` },
          { name: "Funnels", icon: "pipelines", link: `/subaccount/${SEED_IDS.subAccountId}/funnels` },
          { name: "Media", icon: "database", link: `/subaccount/${SEED_IDS.subAccountId}/media` },
          { name: "Automations", icon: "chip", link: `/subaccount/${SEED_IDS.subAccountId}/automations` },
          { name: "Pipelines", icon: "flag", link: `/subaccount/${SEED_IDS.subAccountId}/pipelines` },
          { name: "Contacts", icon: "person", link: `/subaccount/${SEED_IDS.subAccountId}/contacts` },
          { name: "Settings", icon: "settings", link: `/subaccount/${SEED_IDS.subAccountId}/settings` },
        ],
      },
    },
  });

  // Rival SubAccount
  await db.subAccount.upsert({
    where: { id: SEED_IDS.rivalSubAccountId },
    update: {},
    create: {
      id: SEED_IDS.rivalSubAccountId,
      name: "Rival Client",
      subAccountLogo: "/assets/demo/verve-logo.svg",
      companyEmail: "client@rival.example",
      companyPhone: "+1-555-0198",
      address: "888 Secret Rd",
      city: "Denver",
      zipCode: "80202",
      state: "CO",
      country: "USA",
      agencyId: SEED_IDS.rivalAgencyId,
    },
  });

  // Permission for Elena on Helios Labs
  const existingPerm = await db.permissions.findFirst({
    where: { email: SEED_IDS.userEmail, subAccountId: SEED_IDS.subAccountId },
  });
  if (!existingPerm) {
    await db.permissions.create({
      data: {
        email: SEED_IDS.userEmail,
        subAccountId: SEED_IDS.subAccountId,
        access: true,
      },
    });
  }

  // Funnel + Pages
  await db.funnel.upsert({
    where: { id: SEED_IDS.funnelId },
    update: { published: true },
    create: {
      id: SEED_IDS.funnelId,
      name: "Helios Launch Funnel",
      description: "Primary product launch funnel",
      published: true,
      subDomainName: "helios-demo",
      subAccountId: SEED_IDS.subAccountId,
    },
  });

  const defaultContent = JSON.stringify([
    {
      id: "__body",
      name: "Body",
      type: "__body",
      styles: { backgroundColor: "#ffffff" },
      content: [
        {
          id: "hero-section-1",
          name: "Hero Section",
          type: "container",
          styles: { padding: "48px 24px", backgroundColor: "#0f172a", color: "#ffffff" },
          content: [
            {
              id: "hero-title-1",
              name: "Hero Heading",
              type: "text",
              styles: { fontSize: "36px", fontWeight: "700", color: "#ffffff" },
              content: { innerText: "Welcome to Helios Labs", html: "<p>Welcome to Helios Labs</p>" },
            },
            {
              id: "hero-sub-1",
              name: "Hero Subtitle",
              type: "text",
              styles: { fontSize: "18px", color: "#cbd5e1" },
              content: { innerText: "Ship faster with Projex", html: "<p>Ship faster with Projex</p>" },
            },
          ],
        },
      ],
    },
  ]);

  await db.funnelPage.upsert({
    where: { id: SEED_IDS.funnelPageId },
    update: {},
    create: {
      id: SEED_IDS.funnelPageId,
      name: "Home",
      pathName: "",
      order: 0,
      content: defaultContent,
      seoTitle: "Helios Labs — Home",
      seoDescription: "Published demo funnel page",
      funnelId: SEED_IDS.funnelId,
    },
  });

  await db.funnelPage.upsert({
    where: { id: SEED_IDS.funnelPage2Id },
    update: {},
    create: {
      id: SEED_IDS.funnelPage2Id,
      name: "Pricing",
      pathName: "pricing",
      order: 1,
      content: defaultContent,
      seoTitle: "Helios Labs — Pricing",
      funnelId: SEED_IDS.funnelId,
    },
  });

  // Pipeline + Lanes + Contacts + Tickets
  await db.pipeline.upsert({
    where: { id: SEED_IDS.pipelineId },
    update: {},
    create: {
      id: SEED_IDS.pipelineId,
      name: "Sales Pipeline",
      subAccountId: SEED_IDS.subAccountId,
    },
  });

  await db.lane.upsert({
    where: { id: SEED_IDS.lane1Id },
    update: {},
    create: { id: SEED_IDS.lane1Id, name: "New Leads", order: 0, pipelineId: SEED_IDS.pipelineId },
  });

  await db.lane.upsert({
    where: { id: SEED_IDS.lane2Id },
    update: {},
    create: { id: SEED_IDS.lane2Id, name: "Qualified", order: 1, pipelineId: SEED_IDS.pipelineId },
  });

  await db.contact.upsert({
    where: { id: SEED_IDS.contact1Id },
    update: {},
    create: {
      id: SEED_IDS.contact1Id,
      name: "Maya Lin",
      email: "maya@acme.example",
      subAccountId: SEED_IDS.subAccountId,
    },
  });

  await db.contact.upsert({
    where: { id: SEED_IDS.rivalContactId },
    update: {},
    create: {
      id: SEED_IDS.rivalContactId,
      name: "Rival Secret Contact",
      email: "secret@rival.example",
      subAccountId: SEED_IDS.rivalSubAccountId,
    },
  });

  await db.ticket.upsert({
    where: { id: SEED_IDS.ticket1Id },
    update: {},
    create: {
      id: SEED_IDS.ticket1Id,
      name: "Enterprise Deal",
      description: "Annual plan evaluation",
      value: 4500,
      order: 0,
      laneId: SEED_IDS.lane1Id,
      customerId: SEED_IDS.contact1Id,
      assignedUserId: SEED_IDS.userId,
    },
  });

  await db.ticket.upsert({
    where: { id: SEED_IDS.ticket2Id },
    update: {},
    create: {
      id: SEED_IDS.ticket2Id,
      name: "Design Retainer",
      description: "Q1 landing page sprint",
      value: 2500,
      order: 0,
      laneId: SEED_IDS.lane2Id,
      customerId: SEED_IDS.contact1Id,
      assignedUserId: SEED_IDS.userId,
    },
  });

  // Media
  await db.media.upsert({
    where: { id: SEED_IDS.media1Id },
    update: {},
    create: {
      id: SEED_IDS.media1Id,
      name: "Helios Logo",
      link: "/assets/demo/helios-logo.svg",
      type: "image/svg+xml",
      subAccountId: SEED_IDS.subAccountId,
    },
  });

  // Automation
  await db.automation.upsert({
    where: { id: SEED_IDS.automation1Id },
    update: {},
    create: {
      id: SEED_IDS.automation1Id,
      name: "New Lead Welcome",
      description: "Notifies team when a lead arrives",
      triggerType: "MANUAL",
      published: true,
      subAccountId: SEED_IDS.subAccountId,
      nodes: JSON.stringify([
        {
          id: "trigger-1",
          type: "workflowNode",
          position: { x: 100, y: 120 },
          data: { kind: "trigger_manual", label: "Manual Trigger", config: {} },
        },
        {
          id: "notify-1",
          type: "workflowNode",
          position: { x: 420, y: 120 },
          data: { kind: "crm_notify", label: "Notify Team", config: { message: "Lead received!" } },
        },
      ]),
      edges: JSON.stringify([
        { id: "e1", source: "trigger-1", target: "notify-1", type: "workflowEdge" },
      ]),
    },
  });

  console.log("Seeded Projex E2E database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
