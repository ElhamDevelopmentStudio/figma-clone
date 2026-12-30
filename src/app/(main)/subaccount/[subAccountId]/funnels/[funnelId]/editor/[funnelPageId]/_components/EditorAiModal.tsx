"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useEditor, EditorElement } from "@/providers/editor/editor-provider";
import type {
  AiGenerateResponse,
  FollowupQuestion,
  ToolTraceEntry,
} from "@/lib/ai-builder/types";
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  Layers,
  Loader2,
  PlugZap,
  Settings2,
  Sparkles,
  Trash2,
  Wand2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

type LlmConfigState = {
  configured: boolean;
  provider: string;
  baseUrl: string;
  model: string;
  temperature: number;
  hasApiKey: boolean;
  maskedApiKey: string;
};

const PROVIDER_PRESETS = [
  {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "anthropic/claude-3.7-sonnet",
  },
  {
    id: "gemini",
    label: "Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
  },
  {
    id: "groq",
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
  },
  {
    id: "ollama",
    label: "Ollama (Local)",
    baseUrl: "http://localhost:11434/v1",
    model: "qwen2.5:14b",
  },
];

export default function EditorAiModal({
  open,
  onOpenChange,
  subAccountId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subAccountId?: string;
}) {
  const { state, dispatch } = useEditor();
  const [activeTab, setActiveTab] = useState<"build" | "settings">("build");
  const [buildMode, setBuildMode] = useState<"section" | "page">("section");
  const [replaceCanvas, setReplaceCanvas] = useState(true);

  // Builder state
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [followupIntro, setFollowupIntro] = useState<string | null>(null);
  const [followupQuestions, setFollowupQuestions] = useState<
    FollowupQuestion[]
  >([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [lastTrace, setLastTrace] = useState<ToolTraceEntry[]>([]);
  const [lastSummary, setLastSummary] = useState<string | null>(null);

  // Custom LLM BYOK config state
  const [cfg, setCfg] = useState<LlmConfigState>({
    configured: false,
    provider: "custom",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    temperature: 0.4,
    hasApiKey: false,
    maskedApiKey: "",
  });
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingCfg, setSavingCfg] = useState(false);
  const [testingCfg, setTestingCfg] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch("/api/editor/ai-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.baseUrl === "string") {
          setCfg(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  const applyElementsToCanvas = (
    elements: EditorElement[],
    shouldReplace: boolean
  ) => {
    if (shouldReplace && elements.length > 1) {
      const bodyNode = state.editor.elements[0];
      if (bodyNode && bodyNode.id === "__body") {
        dispatch({
          type: "LOAD_DATA",
          payload: {
            elements: [
              {
                ...bodyNode,
                content: elements,
              },
            ],
            withLive: false,
          },
        });
        return;
      }
    }
    for (const el of elements) {
      dispatch({
        type: "ADD_ELEMENT",
        payload: {
          containerId: "__body",
          elementDetails: el,
        },
      });
    }
  };

  const runGeneration = async (opts?: {
    skipFollowup?: boolean;
    submittedAnswers?: Record<string, string>;
  }) => {
    if (!prompt.trim()) return;
    setLoading(true);
    setLastSummary(null);

    try {
      const bodyNode = state.editor.elements[0];
      const existingSections =
        bodyNode && Array.isArray(bodyNode.content)
          ? bodyNode.content.map((el) => ({
              id: el.id,
              name: el.name,
              type: el.type,
            }))
          : [];

      const res = await fetch("/api/editor/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: buildMode,
          prompt: prompt.trim(),
          subAccountId,
          existingSections,
          skipFollowup: Boolean(opts?.skipFollowup),
          answers: opts?.submittedAnswers,
        }),
      });

      const data = (await res.json()) as AiGenerateResponse & {
        error?: string;
        hint?: string;
      };

      if (!res.ok || data.error) {
        toast.error(data.error || "Could not generate content", {
          description: data.hint,
        });
        return;
      }

      if (data.status === "needs_followup") {
        setFollowupIntro(data.intro);
        setFollowupQuestions(data.questions);
        setAnswers({});
        setLastTrace(data.trace || []);
        return;
      }

      const elements =
        data.elements && data.elements.length > 0
          ? data.elements
          : data.element
            ? [data.element]
            : [];

      if (elements.length === 0) {
        toast.error("AI returned no elements");
        return;
      }

      applyElementsToCanvas(
        elements,
        buildMode === "page" && replaceCanvas
      );

      setLastTrace(data.trace || []);
      setLastSummary(data.summary);
      setFollowupQuestions([]);
      setFollowupIntro(null);

      toast.success(
        buildMode === "page"
          ? `AI architected ${elements.length} sections (${data.trace.length} tools)`
          : "AI section inserted"
      );

      if (buildMode === "section") {
        setPrompt("");
        onOpenChange(false);
      }
    } catch {
      toast.error("Could not generate section");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setSavingCfg(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/editor/ai-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: cfg.provider,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          temperature: cfg.temperature,
          ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save LLM settings");
        return;
      }
      setCfg(data);
      setApiKeyInput("");
      toast.success("Custom LLM configuration saved");
    } catch {
      toast.error("Failed to save LLM settings");
    } finally {
      setSavingCfg(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingCfg(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/editor/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          ...(apiKeyInput.trim() ? { apiKey: apiKeyInput.trim() } : {}),
        }),
      });
      const data = await res.json();
      setTestResult({
        ok: Boolean(data.ok),
        message: data.ok ? data.message : data.error || "Connection failed",
      });
    } catch {
      setTestResult({ ok: false, message: "Network error testing endpoint" });
    } finally {
      setTestingCfg(false);
    }
  };

  const handleClearConfig = async () => {
    try {
      await fetch("/api/editor/ai-config", { method: "DELETE" });
      setCfg({
        configured: false,
        provider: "custom",
        baseUrl: "https://api.openai.com/v1",
        model: "gpt-4o-mini",
        temperature: 0.4,
        hasApiKey: false,
        maskedApiKey: "",
      });
      setApiKeyInput("");
      setTestResult(null);
      toast.success("Cleared custom LLM configuration");
    } catch {
      toast.error("Could not clear configuration");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <DialogTitle className="flex items-center gap-2 text-base">
              <Wand2 className="h-4 w-4 text-primary" />
              AI Page Architect
            </DialogTitle>
            <Badge
              variant={cfg.configured ? "default" : "secondary"}
              className="text-[10px] font-medium gap-1"
            >
              <Cpu className="h-3 w-3" />
              {cfg.configured
                ? `Custom LLM · ${cfg.model}`
                : "Built-in Planner (28 Tools)"}
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            Bring your own OpenAI-compatible LLM (API key, model &amp; base URL) with 28 page-building, payment placement, and button-trigger tools.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "build" | "settings")}
          className="mt-1"
        >
          <TabsList className="grid w-full grid-cols-2 h-9">
            <TabsTrigger value="build" className="text-xs gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Build Webpage
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs gap-1.5">
              <Settings2 className="h-3.5 w-3.5" />
              Custom LLM Settings
            </TabsTrigger>
          </TabsList>

          {/* ================= BUILD TAB ================= */}
          <TabsContent value="build" className="space-y-4 pt-3">
            {/* Mode Switcher */}
            <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 p-1.5">
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant={buildMode === "section" ? "default" : "ghost"}
                  className="h-7 text-xs px-3"
                  onClick={() => {
                    setBuildMode("section");
                    setFollowupQuestions([]);
                  }}
                >
                  Quick Section
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={buildMode === "page" ? "default" : "ghost"}
                  className="h-7 text-xs px-3 gap-1.5"
                  onClick={() => setBuildMode("page")}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Full Page Architect
                </Button>
              </div>
              {buildMode === "page" && (
                <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground pr-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={replaceCanvas}
                    onChange={(e) => setReplaceCanvas(e.target.checked)}
                    className="rounded border-border"
                  />
                  Replace canvas
                </label>
              )}
            </div>

            {/* Prompt Input */}
            <div className="space-y-2">
              <Input
                aria-label="AI section prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && followupQuestions.length === 0) {
                    runGeneration();
                  }
                }}
                placeholder={
                  buildMode === "page"
                    ? "Describe your business & offer (e.g. Executive fitness coaching with $299/mo plan & Stripe checkout)"
                    : "e.g. Modern SaaS analytics hero section or Pricing FAQ"
                }
                className="h-10 text-xs"
              />
            </div>

            {/* Follow-up Questions Panel (Max 3 crisp questions) */}
            {followupQuestions.length > 0 && (
              <div
                data-testid="ai-followup-panel"
                className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-3.5"
              >
                <p className="text-xs font-medium text-foreground">
                  {followupIntro}
                </p>
                <div className="space-y-3">
                  {followupQuestions.map((q, idx) => (
                    <div key={q.id} className="space-y-1.5">
                      <Label className="text-xs font-semibold">
                        {idx + 1}. {q.question}
                      </Label>
                      {q.options && q.options.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {q.options.map((opt) => {
                            const selected = answers[q.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: opt,
                                  }))
                                }
                                className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                                  selected
                                    ? "border-primary bg-primary text-primary-foreground font-medium"
                                    : "border-border bg-background hover:bg-muted text-foreground"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <Input
                        value={answers[q.id] || ""}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder={q.placeholder || "Type a short answer..."}
                        className="h-8 text-xs bg-background"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={loading}
                    onClick={() => runGeneration({ skipFollowup: true })}
                    className="text-xs"
                  >
                    Skip &amp; Build Now
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={loading}
                    onClick={() =>
                      runGeneration({
                        skipFollowup: true,
                        submittedAnswers: answers,
                      })
                    }
                    className="gap-1.5 text-xs"
                  >
                    {loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5" />
                    )}
                    Build Page with Answers
                  </Button>
                </div>
              </div>
            )}

            {/* Tool Execution Trace */}
            {lastTrace.length > 0 && (
              <div
                data-testid="ai-tool-trace"
                className="rounded-lg border bg-muted/20 p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Wrench className="h-3 w-3 text-primary" />
                    Tools Executed ({lastTrace.length})
                  </span>
                  {lastSummary && (
                    <span className="text-[11px] text-emerald-500 font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Applied to Canvas
                    </span>
                  )}
                </div>
                {lastSummary && (
                  <p className="text-xs text-foreground">{lastSummary}</p>
                )}
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                  {lastTrace.map((entry, idx) => (
                    <div
                      key={`${entry.tool}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded bg-background/80 px-2 py-1 text-[11px] border border-border/50"
                    >
                      <code className="font-mono text-primary font-semibold">
                        {entry.tool}
                      </code>
                      <span className="text-muted-foreground truncate">
                        {entry.summary}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Actions */}
            {followupQuestions.length === 0 && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-muted-foreground">
                  {cfg.configured
                    ? `Using ${cfg.model} via custom endpoint`
                    : "Tip: Add your own API key in Custom LLM Settings for live AI generation."}
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                  >
                    {lastSummary ? "Done" : "Cancel"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={loading || !prompt.trim()}
                    onClick={() => runGeneration()}
                    className="gap-1.5"
                  >
                    {loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5" />
                    )}
                    {buildMode === "page"
                      ? "Architect Full Page"
                      : "Generate & Insert"}
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* ================= CUSTOM LLM SETTINGS TAB ================= */}
          <TabsContent value="settings" className="space-y-4 pt-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Quick Presets</Label>
              <div className="flex flex-wrap gap-1.5">
                {PROVIDER_PRESETS.map((p) => (
                  <Button
                    key={p.id}
                    type="button"
                    size="sm"
                    variant={cfg.baseUrl === p.baseUrl ? "default" : "outline"}
                    className="h-7 text-[11px]"
                    onClick={() =>
                      setCfg((prev) => ({
                        ...prev,
                        provider: p.id,
                        baseUrl: p.baseUrl,
                        model: p.model,
                      }))
                    }
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="llm-base-url" className="text-xs">
                  Base URL (OpenAI-Compatible)
                </Label>
                <Input
                  id="llm-base-url"
                  aria-label="LLM Base URL"
                  value={cfg.baseUrl}
                  onChange={(e) =>
                    setCfg((prev) => ({ ...prev, baseUrl: e.target.value }))
                  }
                  placeholder="https://api.openai.com/v1"
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="llm-model" className="text-xs">
                  Model Name
                </Label>
                <Input
                  id="llm-model"
                  aria-label="LLM Model"
                  value={cfg.model}
                  onChange={(e) =>
                    setCfg((prev) => ({ ...prev, model: e.target.value }))
                  }
                  placeholder="gpt-4o-mini, claude-3.7-sonnet, qwen2.5:14b"
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label
                  htmlFor="llm-api-key"
                  className="text-xs flex items-center justify-between"
                >
                  <span className="flex items-center gap-1">
                    <KeyRound className="h-3 w-3" />
                    API Key (encrypted at rest)
                  </span>
                  {cfg.hasApiKey && (
                    <span className="text-[10px] text-emerald-500 font-mono">
                      Saved: {cfg.maskedApiKey}
                    </span>
                  )}
                </Label>
                <Input
                  id="llm-api-key"
                  aria-label="LLM API Key"
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={
                    cfg.hasApiKey
                      ? "Leave blank to keep saved key, or paste a new key"
                      : "sk-... (optional for local Ollama)"
                  }
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="llm-temp" className="text-xs">
                  Temperature ({cfg.temperature.toFixed(1)})
                </Label>
                <Input
                  id="llm-temp"
                  aria-label="LLM Temperature"
                  type="number"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={cfg.temperature}
                  onChange={(e) =>
                    setCfg((prev) => ({
                      ...prev,
                      temperature: Number(e.target.value) || 0.4,
                    }))
                  }
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {testResult && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  testResult.ok
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
                }`}
              >
                {testResult.message}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearConfig}
                className="text-xs text-muted-foreground hover:text-destructive gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Reset
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={testingCfg}
                  onClick={handleTestConnection}
                  className="gap-1.5 text-xs"
                >
                  {testingCfg ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <PlugZap className="h-3.5 w-3.5" />
                  )}
                  Test Connection
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={savingCfg}
                  onClick={handleSaveConfig}
                  className="gap-1.5 text-xs"
                >
                  {savingCfg && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Save LLM Settings
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
