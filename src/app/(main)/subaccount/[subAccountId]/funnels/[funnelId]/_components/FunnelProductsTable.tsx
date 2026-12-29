"use client";

import React, { useEffect, useState } from "react";
import Stripe from "stripe";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Funnel } from "@prisma/client";
import {
  Archive,
  Check,
  Loader2,
  Package,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import {
  saveActivityLogsNotification,
  updateFunnelProducts,
} from "@/lib/queries";
import { archiveConnectAccountProduct } from "@/lib/stripe/stripe-actions";
import { Button } from "@/components/ui/button";
import { useModal } from "@/providers/ModalProvider";
import CustomModal from "@/components/global/CustomModal";
import { cn } from "@/lib/utils";
import CreateProductForm from "./CreateProductForm";

interface FunnelProductsTableProps {
  defaultData: Funnel;
  products: Stripe.Product[];
  connectAccountId: string;
}

const FunnelProductsTable: React.FC<FunnelProductsTableProps> = ({
  products,
  defaultData,
  connectAccountId,
}) => {
  const router = useRouter();
  const { setOpen } = useModal();
  const [isLoading, setIsLoading] = useState(false);
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [productList, setProductList] = useState<Stripe.Product[]>(products);
  const [liveProducts, setLiveProducts] = useState<
    { productId: string; recurring: boolean }[]
  >(() => {
    try {
      return JSON.parse(defaultData.liveProducts || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setProductList(products);
  }, [products]);

  const handleSaveProducts = async () => {
    setIsLoading(true);
    try {
      const response = await updateFunnelProducts(
        JSON.stringify(liveProducts),
        defaultData.id
      );
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated funnel products | ${response.name}`,
        subAccountId: defaultData.subAccountId,
      });
      toast.success("Funnel products saved");
      router.refresh();
    } catch {
      toast.error("Could not save funnel products");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleProduct = (product: Stripe.Product) => {
    const defaultPrice = product.default_price as Stripe.Price | null;
    if (!defaultPrice?.id) return;

    const exists = liveProducts.some(
      (prod) => prod.productId === defaultPrice.id
    );
    if (exists) {
      setLiveProducts((prev) =>
        prev.filter((prod) => prod.productId !== defaultPrice.id)
      );
    } else {
      setLiveProducts((prev) => [
        ...prev,
        {
          productId: defaultPrice.id,
          recurring: Boolean(defaultPrice.recurring),
        },
      ]);
    }
  };

  const handleArchiveProduct = async (product: Stripe.Product) => {
    setArchivingId(product.id);
    try {
      await archiveConnectAccountProduct(connectAccountId, product.id);
      const defaultPrice = product.default_price as Stripe.Price | null;
      if (defaultPrice?.id) {
        setLiveProducts((prev) =>
          prev.filter((p) => p.productId !== defaultPrice.id)
        );
      }
      setProductList((prev) => prev.filter((p) => p.id !== product.id));
      toast.success(`Archived "${product.name}"`);
      router.refresh();
    } catch (error: any) {
      toast.error("Failed to archive product", {
        description: error?.message,
      });
    } finally {
      setArchivingId(null);
    }
  };

  const openCreateProductModal = () => {
    setOpen(
      <CustomModal
        title="New Funnel Product"
        subheading="Create a one-time or recurring product directly from Projex. It syncs automatically with your connected Stripe account."
      >
        <CreateProductForm
          connectAccountId={connectAccountId}
          subAccountId={defaultData.subAccountId}
          onCreated={(created) => {
            setProductList((prev) => [created, ...prev]);
            const price = created.default_price as Stripe.Price | null;
            if (price?.id) {
              setLiveProducts((prev) => [
                ...prev,
                { productId: price.id, recurring: Boolean(price.recurring) },
              ]);
            }
          }}
        />
      </CustomModal>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {liveProducts.length} selected for checkout
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={openCreateProductModal}
          className="h-8 gap-1.5 px-3 text-xs border-border/80"
        >
          <Plus className="h-3.5 w-3.5 text-primary" />
          New Product
        </Button>
      </div>

      {productList.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-border/70 bg-background/60 divide-y divide-border/50">
          {productList.map((product) => {
            const defaultPrice = product.default_price as Stripe.Price | null;
            const priceId = defaultPrice?.id;
            const isSelected = Boolean(
              priceId && liveProducts.some((p) => p.productId === priceId)
            );
            const intervalLabel = defaultPrice?.recurring
              ? defaultPrice.recurring.interval === "year"
                ? "Yearly"
                : "Monthly"
              : "One-time";
            const formattedPrice = defaultPrice?.unit_amount
              ? `$${(defaultPrice.unit_amount / 100).toFixed(2)}`
              : "$0.00";
            const imgSrc = product.images?.[0];

            return (
              <div
                key={product.id}
                onClick={() => handleToggleProduct(product)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors",
                  isSelected
                    ? "bg-primary/[0.05]"
                    : "hover:bg-muted/30"
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Toggle ${product.name}`}
                    className={cn(
                      "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card"
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </button>

                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-card">
                    {imgSrc ? (
                      <Image
                        alt={product.name}
                        src={imgSrc}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      <Package className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {product.name}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {intervalLabel}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                    {formattedPrice}
                  </span>
                  <button
                    type="button"
                    aria-label={`Archive ${product.name}`}
                    disabled={archivingId === product.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleArchiveProduct(product);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    {archivingId === product.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Archive className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/70 bg-background/40 px-4 py-10 text-center space-y-2">
          <Package className="mx-auto h-5 w-5 text-muted-foreground" />
          <p className="text-xs font-medium text-foreground">
            No products yet
          </p>
          <p className="text-[11px] text-muted-foreground">
            Create your first product directly here — it syncs with Stripe
            automatically.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={openCreateProductModal}
            className="mt-2 h-8 gap-1.5 px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            New Product
          </Button>
        </div>
      )}

      <div className="flex justify-end pt-1">
        <Button
          size="sm"
          disabled={isLoading}
          onClick={handleSaveProducts}
          className="h-8 px-4 text-xs"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            "Save Products"
          )}
        </Button>
      </div>
    </div>
  );
};

export default FunnelProductsTable;
