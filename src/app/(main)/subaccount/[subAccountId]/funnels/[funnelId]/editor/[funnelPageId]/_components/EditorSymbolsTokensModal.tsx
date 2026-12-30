"use client";

import React, { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEditor, EditorElement } from "@/providers/editor/editor-provider";
import {
  FunnelDesignTokens,
  SavedSymbol,
  getFunnelSymbolsAndTokens,
  saveFunnelDesignTokens,
  saveFunnelSymbol,
} from "@/lib/editor-symbols-actions";
import { Component, Palette, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";

function rekeyElement(el: EditorElement): EditorElement {
  return {
    ...el,
    id: uuid(),
    content: Array.isArray(el.content)
      ? el.content.map(rekeyElement)
      : { ...el.content },
  };
}

export default function EditorSymbolsTokensModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { state, dispatch, funnelId } = useEditor();
  const [symbols, setSymbols] = useState<SavedSymbol[]>([]);
  const [symbolName, setSymbolName] = useState("");
  const [tokens, setTokens] = useState<FunnelDesignTokens>({
    primaryColor: "#10b981",
    surfaceColor: "#ffffff",
    fontFamily: "system-ui, sans-serif",
    borderRadius: "12px",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !funnelId) return;
    getFunnelSymbolsAndTokens(funnelId)
      .then((res) => {
        setTokens(res.tokens);
        setSymbols(res.symbols);
      })
      .catch(() => {});
  }, [open, funnelId]);

  const handleSaveSelectedAsSymbol = async () => {
    const sel = state.editor.selectedElement;
    if (!sel?.id || sel.type === "__body") {
      toast.error("Select an element first to save as a Symbol");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveFunnelSymbol(
        funnelId,
        symbolName.trim() || sel.name || "Reusable Symbol",
        JSON.stringify(sel)
      );
      setSymbols((prev) => [saved, ...prev]);
      setSymbolName("");
      toast.success(`Saved symbol "${saved.name}"`);
    } catch {
      toast.error("Could not save symbol");
    } finally {
      setSaving(false);
    }
  };

  const handleInsertSymbol = (sym: SavedSymbol) => {
    try {
      const parsed = JSON.parse(sym.elementJson) as EditorElement;
      const instance = rekeyElement(parsed);
      dispatch({
        type: "ADD_ELEMENT",
        payload: {
          containerId: "__body",
          elementDetails: instance,
        },
      });
      toast.success(`Inserted symbol "${sym.name}"`);
      onOpenChange(false);
    } catch {
      toast.error("Symbol data is corrupted");
    }
  };

  const handleSaveTokens = async () => {
    setSaving(true);
    try {
      await saveFunnelDesignTokens(funnelId, tokens);
      const body = state.editor.elements[0];
      if (body) {
        dispatch({
          type: "UPDATE_ELEMENT",
          payload: {
            elementDetails: {
              ...body,
              styles: {
                ...body.styles,
                backgroundColor: tokens.surfaceColor,
                fontFamily: tokens.fontFamily,
              },
            },
          },
        });
      }
      toast.success("Funnel design tokens saved");
    } catch {
      toast.error("Could not save design tokens");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" />
            Symbols &amp; Design Tokens
          </DialogTitle>
          <DialogDescription className="text-xs">
            Save reusable sections across pages and configure funnel-wide theme tokens.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Funnel Design Tokens */}
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <Palette className="h-3.5 w-3.5 text-primary" />
                Funnel Design Tokens
              </span>
              <Button
                type="button"
                size="sm"
                disabled={saving}
                onClick={handleSaveTokens}
                className="h-7 text-xs"
              >
                Save Tokens
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Primary Color</span>
                <Input
                  aria-label="Primary Color Token"
                  value={tokens.primaryColor}
                  onChange={(e) =>
                    setTokens((t) => ({ ...t, primaryColor: e.target.value }))
                  }
                  className="h-8 font-mono text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Surface Color</span>
                <Input
                  aria-label="Surface Color Token"
                  value={tokens.surfaceColor}
                  onChange={(e) =>
                    setTokens((t) => ({ ...t, surfaceColor: e.target.value }))
                  }
                  className="h-8 font-mono text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Font Family</span>
                <Input
                  aria-label="Font Family Token"
                  value={tokens.fontFamily}
                  onChange={(e) =>
                    setTokens((t) => ({ ...t, fontFamily: e.target.value }))
                  }
                  className="h-8 text-xs"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-muted-foreground">Border Radius</span>
                <Input
                  aria-label="Border Radius Token"
                  value={tokens.borderRadius}
                  onChange={(e) =>
                    setTokens((t) => ({ ...t, borderRadius: e.target.value }))
                  }
                  className="h-8 font-mono text-xs"
                />
              </label>
            </div>
          </div>

          {/* Reusable Symbols */}
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/50 p-3.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <Component className="h-3.5 w-3.5 text-primary" />
              Reusable Symbols ({symbols.length})
            </span>

            <div className="flex items-center gap-2">
              <Input
                aria-label="New symbol name"
                value={symbolName}
                onChange={(e) => setSymbolName(e.target.value)}
                placeholder="Name selected element as symbol..."
                className="h-8 text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={saving}
                onClick={handleSaveSelectedAsSymbol}
                className="h-8 shrink-0 gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Save Symbol
              </Button>
            </div>

            {symbols.length > 0 ? (
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {symbols.map((sym) => (
                  <div
                    key={sym.id}
                    className="flex items-center justify-between rounded-lg border border-border/60 bg-background px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium">{sym.name}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleInsertSymbol(sym)}
                      className="h-6 px-2 text-[11px]"
                    >
                      Insert
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Select any element on the canvas and save it here to reuse across pages.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
