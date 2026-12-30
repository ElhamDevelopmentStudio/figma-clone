import {
  NodeCategory,
  StoredWorkflowEdge,
  StoredWorkflowNode,
  WorkflowNodeKind,
} from "./types";

export type NodeDefinition = {
  kind: WorkflowNodeKind;
  category: NodeCategory;
  label: string;
  shortDesc: string;
  triggerKey?: string;
  isBranching?: boolean;
  defaultConfig: Record<string, any>;
  sampleVariables?: { label: string; expr: string }[];
};

export const NODE_REGISTRY: Record<WorkflowNodeKind, NodeDefinition> = {
  // ── TRIGGERS ──────────────────────────────────────────────
  trigger_contact_form: {
    kind: "trigger_contact_form",
    category: "trigger",
    label: "Funnel Form Submitted",
    shortDesc: "Runs when a visitor submits a lead form on any funnel page.",
    triggerKey: "CONTACT_FORM",
    defaultConfig: {
      samplePayload: JSON.stringify(
        {
          name: "Jordan Ellis",
          email: "jordan@acme.co",
          funnelName: "Autumn Launch",
          source: "funnel_contact_form",
        },
        null,
        2
      ),
    },
    sampleVariables: [
      { label: "Lead Name", expr: "{{trigger.name}}" },
      { label: "Lead Email", expr: "{{trigger.email}}" },
      { label: "Funnel Name", expr: "{{trigger.funnelName}}" },
    ],
  },
  trigger_schedule: {
    kind: "trigger_schedule",
    category: "trigger",
    label: "Scheduled (Cron)",
    shortDesc: "Runs on a recurring cron schedule (e.g. daily digest at 09:00).",
    triggerKey: "SCHEDULE",
    defaultConfig: {
      cron: "0 9 * * 1-5",
      timezone: "UTC",
      samplePayload: JSON.stringify({ scheduledAt: new Date().toISOString() }, null, 2),
    },
    sampleVariables: [{ label: "Scheduled Time", expr: "{{trigger.scheduledAt}}" }],
  },
  logic_loop: {
    kind: "logic_loop",
    category: "logic",
    label: "Loop / Iterator",
    shortDesc: "Iterates over an array field from previous steps or trigger payload.",
    defaultConfig: {
      itemsExpr: "{{trigger.items}}",
      maxIterations: 20,
    },
  },
  int_send_email: {
    kind: "int_send_email",
    category: "integration",
    label: "Send Email",
    shortDesc: "Sends a transactional email via configured provider (Resend/SMTP).",
    defaultConfig: {
      to: "{{trigger.email}}",
      subject: "Welcome to Projex",
      body: "Hi {{trigger.name}}, thanks for reaching out!",
    },
  },
  int_send_sms: {
    kind: "int_send_sms",
    category: "integration",
    label: "Send SMS",
    shortDesc: "Sends an SMS notification via configured Twilio credentials.",
    defaultConfig: {
      to: "{{trigger.phone}}",
      message: "Hi {{trigger.name}}, we received your request.",
    },
  },
  trigger_stripe_checkout: {
    kind: "trigger_stripe_checkout",
    category: "trigger",
    label: "Stripe Checkout Completed",
    shortDesc: "Runs when a customer completes a Stripe payment or subscription.",
    triggerKey: "STRIPE_CHECKOUT",
    defaultConfig: {
      minAmount: 0,
      samplePayload: JSON.stringify(
        {
          customerName: "Alex Rivera",
          customerEmail: "alex@studio.io",
          amount: 199,
          currency: "usd",
          sessionId: "cs_test_demo_104",
        },
        null,
        2
      ),
    },
    sampleVariables: [
      { label: "Customer Name", expr: "{{trigger.customerName}}" },
      { label: "Customer Email", expr: "{{trigger.customerEmail}}" },
      { label: "Amount (USD)", expr: "{{trigger.amount}}" },
    ],
  },
  trigger_ticket_moved: {
    kind: "trigger_ticket_moved",
    category: "trigger",
    label: "Deal Moved to Lane",
    shortDesc: "Runs when a pipeline ticket is created or moved into a stage.",
    triggerKey: "TICKET_MOVED",
    defaultConfig: {
      laneId: "",
      samplePayload: JSON.stringify(
        {
          ticketId: "tkt_demo_01",
          ticketName: "Pacific Grocer — Retainer",
          value: 12500,
          laneName: "Closed Won",
          contactEmail: "m.chen@pacificgrocer.com",
        },
        null,
        2
      ),
    },
    sampleVariables: [
      { label: "Deal Name", expr: "{{trigger.ticketName}}" },
      { label: "Deal Value", expr: "{{trigger.value}}" },
      { label: "Lane Name", expr: "{{trigger.laneName}}" },
      { label: "Contact Email", expr: "{{trigger.contactEmail}}" },
    ],
  },
  trigger_webhook: {
    kind: "trigger_webhook",
    category: "trigger",
    label: "Incoming Webhook",
    shortDesc: "Triggers via HTTP POST to this workflow's dedicated URL.",
    triggerKey: "WEBHOOK",
    defaultConfig: {
      secretHeader: "",
      samplePayload: JSON.stringify(
        {
          name: "Samira Patel",
          email: "samira@northwind.dev",
          dealValue: 6500,
          source: "external_webhook",
        },
        null,
        2
      ),
    },
    sampleVariables: [
      { label: "Name", expr: "{{trigger.name}}" },
      { label: "Email", expr: "{{trigger.email}}" },
      { label: "Deal Value", expr: "{{trigger.dealValue}}" },
    ],
  },
  trigger_manual: {
    kind: "trigger_manual",
    category: "trigger",
    label: "Manual Trigger",
    shortDesc: "Run on demand from the Automations Studio with custom JSON.",
    triggerKey: "MANUAL",
    defaultConfig: {
      samplePayload: JSON.stringify(
        {
          name: "Elena Vance",
          email: "elena@northstarstudio.co",
          amount: 4500,
        },
        null,
        2
      ),
    },
    sampleVariables: [
      { label: "Name", expr: "{{trigger.name}}" },
      { label: "Email", expr: "{{trigger.email}}" },
      { label: "Amount", expr: "{{trigger.amount}}" },
    ],
  },

  // ── FLOW & LOGIC ──────────────────────────────────────────
  logic_if: {
    kind: "logic_if",
    category: "logic",
    label: "IF Condition",
    shortDesc: "Route execution down True or False branches based on a rule.",
    isBranching: true,
    defaultConfig: {
      left: "{{trigger.amount}}",
      operator: "greater_than",
      right: "1000",
    },
  },
  logic_transform: {
    kind: "logic_transform",
    category: "logic",
    label: "Set / Transform Fields",
    shortDesc: "Compute or format reusable variables for downstream nodes.",
    defaultConfig: {
      fields: [
        { key: "summary", value: "{{trigger.name}} ({{trigger.email}})" },
        { key: "priority", value: "High" },
      ],
    },
  },
  logic_delay: {
    kind: "logic_delay",
    category: "logic",
    label: "Delay / Wait",
    shortDesc: "Pause workflow execution for a short duration (0.5–10s).",
    defaultConfig: {
      seconds: 1,
    },
  },

  // ── PROJEX CRM ────────────────────────────────────────────
  crm_upsert_contact: {
    kind: "crm_upsert_contact",
    category: "crm",
    label: "Create / Update Contact",
    shortDesc: "Save or update a customer contact in this sub-account's CRM.",
    defaultConfig: {
      name: "{{trigger.name || 'New Lead'}}",
      email: "{{trigger.email}}",
    },
  },
  crm_create_ticket: {
    kind: "crm_create_ticket",
    category: "crm",
    label: "Create Pipeline Deal",
    shortDesc: "Add a new deal ticket into a chosen Pipeline & Lane.",
    defaultConfig: {
      pipelineId: "",
      laneId: "",
      title: "New Deal: {{trigger.name || trigger.email}}",
      value: "{{trigger.amount || trigger.dealValue || '0'}}",
      description: "Created automatically from {{trigger.source || 'workflow'}}",
      tagId: "",
    },
  },
  crm_move_ticket: {
    kind: "crm_move_ticket",
    category: "crm",
    label: "Move Deal to Lane",
    shortDesc: "Move an existing ticket into another pipeline stage.",
    defaultConfig: {
      ticketId: "{{trigger.ticketId}}",
      targetLaneId: "",
    },
  },
  crm_notify: {
    kind: "crm_notify",
    category: "crm",
    label: "Workspace Notification",
    shortDesc: "Post an alert to the sub-account activity log & bell feed.",
    defaultConfig: {
      message:
        "Automation triggered for {{trigger.name || trigger.customerName || 'a lead'}} ({{trigger.email || trigger.customerEmail || 'no email'}})",
    },
  },

  // ── INTEGRATIONS ──────────────────────────────────────────
  int_http_request: {
    kind: "int_http_request",
    category: "integration",
    label: "HTTP Request",
    shortDesc: "Send a real GET/POST/PUT/DELETE request to any external API.",
    defaultConfig: {
      method: "POST",
      url: "https://httpbin.org/post",
      headersJson: '{\n  "Content-Type": "application/json"\n}',
      bodyJson:
        '{\n  "name": "{{trigger.name}}",\n  "email": "{{trigger.email}}",\n  "source": "projex-automation"\n}',
    },
  },
  int_slack_discord: {
    kind: "int_slack_discord",
    category: "integration",
    label: "Slack / Discord Webhook",
    shortDesc: "Post a formatted message to a Slack or Discord channel.",
    defaultConfig: {
      provider: "slack",
      webhookUrl: "",
      message:
        "🚀 New event in Projex: *{{trigger.name || trigger.customerName}}* ({{trigger.email || trigger.customerEmail}})",
    },
  },
};

export const NODE_LIST = Object.values(NODE_REGISTRY);

export const CATEGORY_META: Record<
  NodeCategory,
  { label: string; colorClass: string; badgeClass: string; hex: string }
> = {
  trigger: {
    label: "Triggers",
    colorClass: "text-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    hex: "#10b981",
  },
  logic: {
    label: "Flow & Logic",
    colorClass: "text-amber-400",
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    hex: "#f59e0b",
  },
  crm: {
    label: "Projex CRM",
    colorClass: "text-sky-400",
    badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    hex: "#38bdf8",
  },
  integration: {
    label: "Integrations",
    colorClass: "text-violet-400",
    badgeClass: "border-violet-500/30 bg-violet-500/10 text-violet-400",
    hex: "#a78bfa",
  },
};

export type WorkflowTemplate = {
  id: string;
  name: string;
  description: string;
  triggerType: string;
  nodes: StoredWorkflowNode[];
  edges: StoredWorkflowEdge[];
};

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: "lead-qualification",
    name: "Lead Capture & VIP Qualification",
    description:
      "Saves funnel leads to CRM, checks if they use a work email, then routes VIPs to a priority alert.",
    triggerType: "CONTACT_FORM",
    nodes: [
      {
        id: "n-trigger",
        type: "workflowNode",
        position: { x: 60, y: 180 },
        data: {
          kind: "trigger_contact_form",
          label: "Funnel Form Submitted",
          config: { ...NODE_REGISTRY.trigger_contact_form.defaultConfig },
        },
      },
      {
        id: "n-contact",
        type: "workflowNode",
        position: { x: 350, y: 180 },
        data: {
          kind: "crm_upsert_contact",
          label: "Save Lead Contact",
          config: { ...NODE_REGISTRY.crm_upsert_contact.defaultConfig },
        },
      },
      {
        id: "n-if",
        type: "workflowNode",
        position: { x: 640, y: 180 },
        data: {
          kind: "logic_if",
          label: "Is Business Email?",
          config: {
            left: "{{trigger.email}}",
            operator: "not_contains",
            right: "@gmail.com",
          },
        },
      },
      {
        id: "n-vip-notify",
        type: "workflowNode",
        position: { x: 960, y: 80 },
        data: {
          kind: "crm_notify",
          label: "VIP Lead Alert",
          config: {
            message:
              "🔥 VIP company lead captured: {{trigger.name}} ({{trigger.email}})",
          },
        },
      },
      {
        id: "n-std-notify",
        type: "workflowNode",
        position: { x: 960, y: 270 },
        data: {
          kind: "crm_notify",
          label: "Standard Lead Log",
          config: {
            message:
              "New funnel lead saved: {{trigger.name}} ({{trigger.email}})",
          },
        },
      },
    ],
    edges: [
      { id: "e-1", source: "n-trigger", target: "n-contact", type: "workflowEdge" },
      { id: "e-2", source: "n-contact", target: "n-if", type: "workflowEdge" },
      {
        id: "e-3",
        source: "n-if",
        sourceHandle: "true",
        target: "n-vip-notify",
        type: "workflowEdge",
        label: "True",
      },
      {
        id: "e-4",
        source: "n-if",
        sourceHandle: "false",
        target: "n-std-notify",
        type: "workflowEdge",
        label: "False",
      },
    ],
  },
  {
    id: "stripe-sale-ops",
    name: "Stripe Sale → Alert & Webhook",
    description:
      "Notifies your workspace and forwards order data to your external API whenever a checkout succeeds.",
    triggerType: "STRIPE_CHECKOUT",
    nodes: [
      {
        id: "n-trigger",
        type: "workflowNode",
        position: { x: 60, y: 160 },
        data: {
          kind: "trigger_stripe_checkout",
          label: "Stripe Checkout Completed",
          config: { ...NODE_REGISTRY.trigger_stripe_checkout.defaultConfig },
        },
      },
      {
        id: "n-notify",
        type: "workflowNode",
        position: { x: 370, y: 160 },
        data: {
          kind: "crm_notify",
          label: "Revenue Notification",
          config: {
            message:
              "💳 Checkout paid: ${{trigger.amount}} from {{trigger.customerName || trigger.customerEmail}}",
          },
        },
      },
      {
        id: "n-http",
        type: "workflowNode",
        position: { x: 680, y: 160 },
        data: {
          kind: "int_http_request",
          label: "Forward Order Webhook",
          config: {
            method: "POST",
            url: "https://httpbin.org/post",
            headersJson: '{\n  "Content-Type": "application/json"\n}',
            bodyJson:
              '{\n  "event": "checkout.completed",\n  "customer": "{{trigger.customerEmail}}",\n  "amount": "{{trigger.amount}}"\n}',
          },
        },
      },
    ],
    edges: [
      { id: "e-1", source: "n-trigger", target: "n-notify", type: "workflowEdge" },
      { id: "e-2", source: "n-notify", target: "n-http", type: "workflowEdge" },
    ],
  },
  {
    id: "webhook-to-crm",
    name: "Inbound Webhook → CRM Pipeline",
    description:
      "Receive leads from Typeform, Zapier, or any API and automatically create a Contact and Deal.",
    triggerType: "WEBHOOK",
    nodes: [
      {
        id: "n-trigger",
        type: "workflowNode",
        position: { x: 60, y: 160 },
        data: {
          kind: "trigger_webhook",
          label: "Incoming Webhook",
          config: { ...NODE_REGISTRY.trigger_webhook.defaultConfig },
        },
      },
      {
        id: "n-transform",
        type: "workflowNode",
        position: { x: 360, y: 160 },
        data: {
          kind: "logic_transform",
          label: "Format Lead Data",
          config: {
            fields: [
              { key: "dealTitle", value: "Inbound: {{trigger.name || 'Prospect'}}" },
              { key: "source", value: "External Webhook" },
            ],
          },
        },
      },
      {
        id: "n-contact",
        type: "workflowNode",
        position: { x: 660, y: 160 },
        data: {
          kind: "crm_upsert_contact",
          label: "Upsert CRM Contact",
          config: { ...NODE_REGISTRY.crm_upsert_contact.defaultConfig },
        },
      },
      {
        id: "n-notify",
        type: "workflowNode",
        position: { x: 960, y: 160 },
        data: {
          kind: "crm_notify",
          label: "Log Webhook Lead",
          config: {
            message:
              "⚡ Webhook lead received: {{trigger.name}} ({{trigger.email}})",
          },
        },
      },
    ],
    edges: [
      { id: "e-1", source: "n-trigger", target: "n-transform", type: "workflowEdge" },
      { id: "e-2", source: "n-transform", target: "n-contact", type: "workflowEdge" },
      { id: "e-3", source: "n-contact", target: "n-notify", type: "workflowEdge" },
    ],
  },
];

export function detectTriggerTypeFromNodes(nodes: StoredWorkflowNode[]): string {
  const triggerNode = nodes.find(
    (n) => NODE_REGISTRY[n.data.kind]?.category === "trigger"
  );
  if (!triggerNode) return "MANUAL";
  return NODE_REGISTRY[triggerNode.data.kind]?.triggerKey || "MANUAL";
}
