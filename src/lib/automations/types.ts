export type NodeCategory = "trigger" | "logic" | "crm" | "integration";

export type WorkflowNodeKind =
  // Triggers
  | "trigger_contact_form"
  | "trigger_stripe_checkout"
  | "trigger_ticket_moved"
  | "trigger_webhook"
  | "trigger_manual"
  // Flow & Logic
  | "logic_if"
  | "logic_transform"
  | "logic_delay"
  // Projex CRM
  | "crm_upsert_contact"
  | "crm_create_ticket"
  | "crm_move_ticket"
  | "crm_notify"
  // Integrations
  | "int_http_request"
  | "int_slack_discord";

export type WorkflowNodeData = {
  kind: WorkflowNodeKind;
  label: string;
  subtitle?: string;
  config: Record<string, any>;
  // Transient runtime execution metadata (stripped before saving)
  runtimeStatus?: "idle" | "running" | "success" | "error" | "skipped";
  runtimeDurationMs?: number;
  runtimeError?: string;
};

export type StoredWorkflowNode = {
  id: string;
  type: "workflowNode";
  position: { x: number; y: number };
  data: WorkflowNodeData;
};

export type StoredWorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: string;
  animated?: boolean;
  label?: string;
};

export type NodeStepLog = {
  nodeId: string;
  nodeLabel: string;
  kind: WorkflowNodeKind;
  status: "success" | "error" | "skipped";
  durationMs: number;
  input: Record<string, any>;
  output: Record<string, any>;
  error?: string;
  branchTaken?: "true" | "false";
};

export type AutomationExecutionSummary = {
  id: string;
  automationId: string;
  automationName?: string;
  status: "SUCCESS" | "ERROR" | "RUNNING";
  triggerType: string;
  triggerPayload: Record<string, any>;
  steps: NodeStepLog[];
  durationMs: number;
  error?: string | null;
  createdAt: string;
};

export type WorkspaceResources = {
  pipelines: {
    id: string;
    name: string;
    Lane: { id: string; name: string }[];
  }[];
  tags: { id: string; name: string; color: string }[];
};
