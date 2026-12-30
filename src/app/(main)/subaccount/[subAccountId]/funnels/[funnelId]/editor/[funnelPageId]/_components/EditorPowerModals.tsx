/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FunnelPage } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import {
  Check,
  Code2,
  Copy,
  Download,
  Globe,
  History,
  Loader2,
  Plus,
  RotateCcw,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { useEditor } from "@/providers/editor/editor-provider";
import { exportPageToHtml } from "@/lib/editor-export";
import {
  createFunnelPageSnapshot,
  getFunnelPageSnapshots,
  restoreFunnelPageSnapshot,
  updateFunnelPageSettings,
} from "@/lib/editor-page-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type PowerModalTab = "seo" | "code" | "history" | "export" | null;

type SnapshotItem = {
  id: string;
  label: string;
  createdAt: string;
  content: string;
};

type Props = {
  openTab: PowerModalTab;
  onClose: () => void;
  onSwitchTab: (tab: Exclude<PowerModalTab, null>) => void;
  subAccountId: string;
  funnelId: string;
  funnelPageDetails: FunnelPage;
};

export default function EditorPowerModals({
  openTab,
  onClose,
  onSwitchTab,
  subAccountId,
  funnelId,
  funnelPageDetails,
}: Props) {
  const { state, dispatch } = useEditor();

  // SEO & Custom Code state
  const [seoTitle, setSeoTitle] = useState(
    funnelPageDetails.seoTitle || funnelPageDetails.name || ""
  );
  const [seoDescription, setSeoDescription] = useState(
    funnelPageDetails.seoDescription || ""
  );
  const [ogImage, setOgImage] = useState(funnelPageDetails.ogImage || "");
  const [customCss, setCustomCss] = useState(funnelPageDetails.customCss || "");
  const [customHeadScript, setCustomHeadScript] = useState(
    funnelPageDetails.customHeadScript || ""
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Version History state
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [creatingSnap, setCreatingSnap] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Export state
  const [copiedHtml, setCopiedHtml] = useState(false);

  useEffect(() => {
    if (openTab === "history") {
      setLoadingSnapshots(true);
      getFunnelPageSnapshots(funnelPageDetails.id)
        .then((rows) => setSnapshots(rows))
        .catch(() => setSnapshots([]))
        .finally(() => setLoadingSnapshots(false));
    }
  }, [openTab, funnelPageDetails.id]);

  const exportedHtml = useMemo(() => {
    if (openTab !== "export") return "";
    return exportPageToHtml({
      elements: state.editor.elements,
      title: seoTitle || funnelPageDetails.name,
      description: seoDescription,
      customCss,
    });
  }, [
    openTab,
    state.editor.elements,
    seoTitle,
    funnelPageDetails.name,
    seoDescription,
    customCss,
  ]);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await updateFunnelPageSettings({
        pageId: funnelPageDetails.id,
        subAccountId,
        funnelId,
        seoTitle,
        seoDescription,
        ogImage,
        customCss,
        customHeadScript,
      });
      toast.success("Page settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateSnapshot = async () => {
    setCreatingSnap(true);
    try {
      const content = JSON.stringify(state.editor.elements);
      const created = await createFunnelPageSnapshot({
        pageId: funnelPageDetails.id,
        content,
        label: snapshotLabel.trim() || "Manual snapshot",
      });
      setSnapshots((prev) => [{ ...created, content }, ...prev]);
      setSnapshotLabel("");
      toast.success("Snapshot created");
    } catch {
      toast.error("Could not create snapshot");
    } finally {
      setCreatingSnap(false);
    }
  };

  const handleRestoreSnapshot = async (snap: SnapshotItem) => {
    setRestoringId(snap.id);
    try {
      const res = await restoreFunnelPageSnapshot({
        pageId: funnelPageDetails.id,
        snapshotId: snap.id,
        subAccountId,
        funnelId,
      });
      const parsed = JSON.parse(res.content);
      dispatch({
        type: "LOAD_DATA",
        payload: { elements: parsed, withLive: false },
      });
      toast.success(`Restored "${res.label}"`);
      onClose();
    } catch {
      toast.error("Could not restore snapshot");
    } finally {
      setRestoringId(null);
    }
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(exportedHtml);
    setCopiedHtml(true);
    toast.success("Copied standalone HTML");
    setTimeout(() => setCopiedHtml(false), 1800);
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([exportedHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(funnelPageDetails.pathName || funnelPageDetails.name || "page").toLowerCase().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={openTab !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl border-border/80 bg-card p-0 overflow-hidden">
        <div className="border-b border-border/70 px-6 pt-5 pb-4">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Page Publishing &amp; Developer Tools
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configure SEO metadata, inject custom code, restore snapshots, or
              export clean HTML.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid grid-cols-4 rounded-lg border border-border/80 bg-background p-1 text-xs">
            {(
              [
                { id: "seo", label: "SEO & Social", icon: Globe },
                { id: "code", label: "Custom Code", icon: Code2 },
                { id: "history", label: "Versions", icon: History },
                { id: "export", label: "Export HTML", icon: Download },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = openTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`power-tab-${t.id}`}
                  onClick={() => onSwitchTab(t.id)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-medium transition-colors",
                    active
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5", active && "text-primary")} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-5">
          {/* TAB 1: SEO & LIVE OG SOCIAL PREVIEW */}
          {openTab === "seo" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  SEO Page Title
                </label>
                <Input
                  data-testid="seo-title-input"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="My High-Converting Landing Page"
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Meta Description
                </label>
                <Textarea
                  data-testid="seo-description-input"
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Concise summary shown in Google results and social links…"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  OpenGraph Share Image URL
                </label>
                <Input
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="https://..."
                  className="h-9 font-mono text-xs"
                />
              </div>

              {/* Live Social Share Preview Card */}
              <div className="space-y-1.5 pt-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Live Social Card Preview
                </p>
                <div
                  data-testid="seo-og-preview"
                  className="overflow-hidden rounded-xl border border-border/80 bg-background"
                >
                  {ogImage ? (
                    <img
                      src={ogImage}
                      alt="OG preview"
                      className="h-36 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-24 items-center justify-center bg-muted/40 font-mono text-[11px] text-muted-foreground">
                      1200 × 630 OpenGraph preview image
                    </div>
                  )}
                  <div className="p-3 space-y-0.5 border-t border-border/60">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {seoTitle || funnelPageDetails.name}
                    </p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {seoDescription ||
                        "Add a meta description to control how this page appears when shared."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  disabled={savingSettings}
                  onClick={handleSaveSettings}
                  data-testid="save-seo-btn"
                  className="h-8 gap-1.5 text-xs"
                >
                  {savingSettings ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save SEO Settings
                </Button>
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM CSS & HEAD SCRIPTS */}
          {openTab === "code" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Custom Page CSS (injected on published page)
                </label>
                <Textarea
                  data-testid="custom-css-input"
                  rows={6}
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  placeholder={"/* e.g. smooth scrolling */\nhtml { scroll-behavior: smooth; }"}
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Custom Head Snippet (Analytics, Meta Pixel, Chat Widget)
                </label>
                <Textarea
                  rows={4}
                  value={customHeadScript}
                  onChange={(e) => setCustomHeadScript(e.target.value)}
                  placeholder="<!-- Paste tracking snippet here -->"
                  className="font-mono text-xs"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  disabled={savingSettings}
                  onClick={handleSaveSettings}
                  className="h-8 gap-1.5 text-xs"
                >
                  {savingSettings ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save Custom Code
                </Button>
              </div>
            </div>
          )}

          {/* TAB 3: VERSION HISTORY & ROLLBACK */}
          {openTab === "history" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  data-testid="snapshot-label-input"
                  value={snapshotLabel}
                  onChange={(e) => setSnapshotLabel(e.target.value)}
                  placeholder="Snapshot label (e.g. Before hero redesign)…"
                  className="h-8 text-xs"
                />
                <Button
                  size="sm"
                  disabled={creatingSnap}
                  onClick={handleCreateSnapshot}
                  data-testid="create-snapshot-btn"
                  className="h-8 shrink-0 gap-1.5 text-xs"
                >
                  {creatingSnap ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Save Snapshot
                </Button>
              </div>

              {loadingSnapshots ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              ) : snapshots.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border/70 py-10 text-center text-xs text-muted-foreground">
                  No snapshots yet. Click <strong>Save Snapshot</strong> or hit{" "}
                  <strong>Save</strong> in the toolbar to create a restore point.
                </p>
              ) : (
                <div className="divide-y divide-border/60 rounded-xl border border-border/80 bg-background/60">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {snap.label}
                        </p>
                        <p className="font-mono text-[10.5px] text-muted-foreground">
                          {formatDistanceToNow(new Date(snap.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={restoringId === snap.id}
                        onClick={() => handleRestoreSnapshot(snap)}
                        className="h-7 gap-1.5 text-[11px]"
                      >
                        {restoringId === snap.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3 w-3" />
                        )}
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STANDALONE HTML/CSS EXPORT */}
          {openTab === "export" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Clean standalone HTML5 document with compiled responsive &amp;
                  hover CSS.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyHtml}
                    className="h-7 gap-1.5 text-xs"
                  >
                    {copiedHtml ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleDownloadHtml}
                    className="h-7 gap-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .html
                  </Button>
                </div>
              </div>

              <pre
                data-testid="exported-html-code"
                className="max-h-72 overflow-auto rounded-xl border border-border/80 bg-zinc-950 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-300"
              >
                {exportedHtml}
              </pre>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
