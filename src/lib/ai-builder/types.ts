import type { EditorElement } from "@/providers/editor/editor-provider";

export type AiTheme = {
  brandName: string;
  primaryColor: string;
  accentColor: string;
  surfaceColor: string;
  darkSurfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  fontFamily: string;
  borderRadius: string;
  tone: "dark" | "light" | "editorial" | "bold";
};

export type FollowupQuestion = {
  id: string;
  question: string;
  placeholder?: string;
  options?: string[];
};

export type ToolTraceEntry = {
  tool: string;
  summary: string;
  argsPreview?: Record<string, unknown>;
};

export type AiCanvasState = {
  theme: AiTheme;
  sections: EditorElement[];
  followupQuestions: FollowupQuestion[] | null;
  followupIntro: string | null;
  trace: ToolTraceEntry[];
  availableAutomations: { id: string; name: string }[];
};

export type OpenAiToolDef = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

export type AiGenerateResponse =
  | {
      status: "needs_followup";
      intro: string;
      questions: FollowupQuestion[];
      providerUsed: "custom" | "builtin";
      modelUsed: string;
      trace: ToolTraceEntry[];
    }
  | {
      status: "completed";
      summary: string;
      elements: EditorElement[];
      element?: EditorElement; // Backwards-compatible single-element field
      theme: AiTheme;
      providerUsed: "custom" | "builtin";
      modelUsed: string;
      trace: ToolTraceEntry[];
      replacePage: boolean;
    };

export const DEFAULT_AI_THEME: AiTheme = {
  brandName: "Projex Studio",
  primaryColor: "#10b981",
  accentColor: "#38bdf8",
  surfaceColor: "#ffffff",
  darkSurfaceColor: "#09090b",
  textColor: "#09090b",
  mutedTextColor: "#71717a",
  fontFamily: "Inter, system-ui, sans-serif",
  borderRadius: "12px",
  tone: "dark",
};
