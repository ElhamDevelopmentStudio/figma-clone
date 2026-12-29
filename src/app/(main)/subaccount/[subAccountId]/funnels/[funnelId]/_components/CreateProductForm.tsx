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
  const [billingMode, setBillingMode] = useState<"one_time" | "monthly" | "yearly">("one_time");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseFloat(price);
    if (!name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0.5) {
      toast.error("Please enter a valid price of at least $0.50.");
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
      toast.error("Failed to create product", {
        description: error?.message || "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Product Name
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Growth Retainer"
          className="h-9 text-xs"
          disabled={submitting}
          required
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
          className="min-h-[72px] text-xs"
          disabled={submitting}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              onChange={(e) => setPrice(e.target.value)}
              placeholder="49.00"
              className="h-9 pl-7 font-mono text-xs"
              disabled={submitting}
              required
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

      <div className="flex justify-end gap-2 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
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
