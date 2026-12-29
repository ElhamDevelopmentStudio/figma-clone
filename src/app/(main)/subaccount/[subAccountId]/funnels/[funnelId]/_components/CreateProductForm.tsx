"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import FileUpload from "@/components/global/FileUpload";
import { createConnectAccountProduct } from "@/lib/stripe/stripe-actions";
import { saveActivityLogsNotification } from "@/lib/queries";
import { useModal } from "@/providers/ModalProvider";
import { cn } from "@/lib/utils";
import Stripe from "stripe";

type Props = {
  connectAccountId: string;
  subAccountId: string;
  onCreated?: (product: Stripe.Product) => void;
};

export default function CreateProductForm({
  connectAccountId,
  subAccountId,
  onCreated,
}: Props) {
  const router = useRouter();
  const { setClose } = useModal();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [billingMode, setBillingMode] = useState<
    "one_time" | "monthly" | "yearly"
  >("one_time");
  const [imageUrl, setImageUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async () => {
    setErrorMsg(null);
    const numericPrice = parseFloat(price);

    if (!name.trim()) {
      setErrorMsg("Please enter a product name.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0.5) {
      setErrorMsg("Please enter a price of at least $0.50.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createConnectAccountProduct({
        stripeAccount: connectAccountId,
        name,
        description,
        amountInDollars: numericPrice,
        billingType: billingMode === "one_time" ? "one_time" : "recurring",
        interval: billingMode === "yearly" ? "year" : "month",
        imageUrl: imageUrl || undefined,
      });

      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Created product | ${created.name}`,
        subAccountId,
      });

      toast.success(`Created "${created.name}"`, {
        description: "Synced with your connected Stripe account.",
      });
      onCreated?.(created);
      setClose();
      router.refresh();
    } catch (error: any) {
      const msg = error?.message || "Failed to create product.";
      setErrorMsg(msg);
      toast.error("Failed to create product", { description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        handleCreate();
      }}
      className="space-y-4"
    >
      {errorMsg && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {errorMsg}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Product Name
        </label>
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="e.g. Growth Retainer"
          className="h-9 text-xs border-border/70 bg-background/70"
          disabled={submitting}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Description
        </label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short summary shown on checkout..."
          className="min-h-[64px] text-xs border-border/70 bg-background/70"
          disabled={submitting}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            Price (USD)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
              $
            </span>
            <Input
              type="number"
              step="0.01"
              min="0.50"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="49.00"
              className="h-9 pl-7 font-mono text-xs border-border/70 bg-background/70"
              disabled={submitting}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            Billing Type
          </label>
          <div className="grid grid-cols-3 rounded-lg border border-border/80 bg-background p-0.5">
            {(
              [
                { id: "one_time", label: "One-time" },
                { id: "monthly", label: "Monthly" },
                { id: "yearly", label: "Yearly" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={submitting}
                onClick={() => setBillingMode(opt.id)}
                className={cn(
                  "rounded-md py-1.5 text-[11px] font-medium transition-colors",
                  billingMode === opt.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Product Image (optional)
        </label>
        <FileUpload
          apiEndpoint="subaccountLogo"
          value={imageUrl}
          onChange={(url) => setImageUrl(url || "")}
        />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs border-border/80"
          onClick={setClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 px-4 text-xs"
          disabled={submitting}
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            "Create Product"
          )}
        </Button>
      </div>
    </form>
  );
}
