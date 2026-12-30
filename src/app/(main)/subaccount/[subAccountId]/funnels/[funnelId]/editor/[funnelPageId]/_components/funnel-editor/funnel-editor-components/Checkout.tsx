/* eslint-disable @next/next/no-img-element */
"use client";

import Loading from "@/components/global/Loading";
import { toast } from "@/components/ui/use-toast";
import { getFunnel, getSubaccountDetails } from "@/lib/queries";
import { getConnectAccountProducts } from "@/lib/stripe/stripe-actions";
import { getStripe } from "@/lib/stripe/stripe-client";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

type Props = {
  element: EditorElement;
};

type LivePriceRef = {
  productId: string; // Actually the Stripe Price ID stored in funnel.liveProducts
  recurring: boolean;
};

type SelectableProduct = {
  priceId: string;
  recurring: boolean;
  interval?: string;
  name: string;
  description?: string | null;
  image?: string;
  unitAmount: number;
  currency: string;
};

function formatMoney(cents: number, currency = "usd") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(cents / 100);
  } catch {
    return `$${(cents / 100).toFixed(2)}`;
  }
}

const Checkout = ({ element }: Props) => {
  const { dispatch, state, subAccountId, funnelId } = useEditor();

  const [subAccountConnectAccId, setSubAccountConnectAccId] = useState("");
  const [livePrices, setLivePrices] = useState<LivePriceRef[]>([]);
  const [products, setProducts] = useState<SelectableProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Selected Stripe Price IDs chosen by the customer (1, more, or all)
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Active Stripe Embedded Checkout session
  const [clientSecret, setClientSecret] = useState("");
  const [creatingSession, setCreatingSession] = useState(false);

  const options = useMemo(() => ({ clientSecret }), [clientSecret]);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;

  // 1. Fetch connected Stripe account ID
  useEffect(() => {
    if (!subAccountId) return;
    let cancelled = false;
    const fetchData = async () => {
      const subaccountDetails = await getSubaccountDetails(subAccountId);
      if (!cancelled && subaccountDetails?.connectAccountId) {
        setSubAccountConnectAccId(subaccountDetails.connectAccountId);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [subAccountId]);

  // 2. Fetch funnel's enabled liveProducts
  useEffect(() => {
    if (!funnelId) return;
    let cancelled = false;
    const fetchData = async () => {
      const funnelData = await getFunnel(funnelId);
      if (cancelled) return;
      try {
        const parsed = JSON.parse(funnelData?.liveProducts || "[]");
        setLivePrices(Array.isArray(parsed) ? parsed : []);
      } catch {
        setLivePrices([]);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [funnelId]);

  // 3. Hydrate full product details (name, price, image, interval) from Stripe Connect
  useEffect(() => {
    if (!subAccountConnectAccId) return;
    let cancelled = false;
    setLoadingProducts(true);

    const loadProducts = async () => {
      try {
        if (!livePrices.length) {
          if (!cancelled) {
            setProducts([]);
            setSelectedIds([]);
          }
          return;
        }

        const stripeProducts = await getConnectAccountProducts(
          subAccountConnectAccId
        );
        if (cancelled) return;

        const priceMap = new Map<string, SelectableProduct>();
        for (const p of stripeProducts) {
          const dp = p.default_price;
          if (!dp || typeof dp === "string") continue;
          priceMap.set(dp.id, {
            priceId: dp.id,
            recurring: Boolean(dp.recurring),
            interval: dp.recurring?.interval,
            name: p.name,
            description: p.description,
            image: p.images?.[0],
            unitAmount: dp.unit_amount ?? 0,
            currency: dp.currency || "usd",
          });
        }

        const matched: SelectableProduct[] = livePrices
          .map((ref) => priceMap.get(ref.productId))
          .filter((item): item is SelectableProduct => Boolean(item));

        setProducts(matched);
        // Default to selecting the first product so the buyer isn't forced to buy all at once
        setSelectedIds((prev) => {
          const stillValid = prev.filter((id) =>
            matched.some((m) => m.priceId === id)
          );
          if (stillValid.length > 0) return stillValid;
          return matched.length > 0 ? [matched[0].priceId] : [];
        });
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    };

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [subAccountConnectAccId, livePrices]);

  // Reset active checkout session if switching back to edit mode
  useEffect(() => {
    if (isEdit && clientSecret) {
      setClientSecret("");
    }
  }, [isEdit, clientSecret]);

  const toggleProduct = (priceId: string) => {
    setSelectedIds((prev) =>
      prev.includes(priceId)
        ? prev.filter((id) => id !== priceId)
        : [...prev, priceId]
    );
  };

  const allSelected =
    products.length > 0 && selectedIds.length === products.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.priceId));
    }
  };

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.priceId)),
    [products, selectedIds]
  );

  const summary = useMemo(() => {
    let oneTime = 0;
    let recurring = 0;
    let currency = "usd";
    for (const p of selectedProducts) {
      currency = p.currency || currency;
      if (p.recurring) recurring += p.unitAmount;
      else oneTime += p.unitAmount;
    }
    return { oneTime, recurring, currency };
  }, [selectedProducts]);

  const handleStartCheckout = async () => {
    if (!selectedProducts.length || !subAccountId || !subAccountConnectAccId) {
      return;
    }

    setCreatingSession(true);
    try {
      const pricesPayload = selectedProducts.map((p) => ({
        productId: p.priceId,
        recurring: p.recurring,
      }));

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_URL || "/"}api/stripe/create-checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subAccountConnectAccId,
            prices: pricesPayload,
            subAccountId,
          }),
        }
      );

      const responseJson = await response.json();
      if (!responseJson) throw new Error("Something went wrong");
      if (responseJson.error) throw new Error(responseJson.error);
      if (responseJson.clientSecret) {
        setClientSecret(responseJson.clientSecret);
      }
    } catch (error) {
      toast({
        open: true,
        className: "z-[100000]",
        variant: "destructive",
        title: "Checkout error",
        description:
          error instanceof Error ? error.message : "Could not load checkout",
      });
    } finally {
      setCreatingSession(false);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  if (!isEdit && element.hidden) return null;

  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  return (
    <ElementContextMenu element={element}>
      <div
        data-el={element.id}
        style={effectiveStyles}
        draggable={isEdit && !element.locked}
        onDragStart={(e) => {
          if (!isEdit || element.locked) return;
          e.stopPropagation();
          e.dataTransfer.setData("moveNodeId", element.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={handleClick}
        className={cn(
          "relative w-full transition-all duration-150",
          isEdit && "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
          isEdit &&
            state.editor.wireframeMode &&
            "outline outline-1 outline-dashed outline-sky-500/40",
          isSelected && "ring-2 ring-primary",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
      <ElementToolbar element={element} />

      {/* EDIT MODE: Static preview showing real configured products without mounting live Stripe iframe */}
      {isEdit ? (
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Interactive Product Checkout
                </p>
                <p className="text-xs text-zinc-500">
                  {products.length > 0
                    ? `Visitors can choose 1, multiple, or all ${products.length} products`
                    : livePrices.length > 0
                      ? `${livePrices.length} product${livePrices.length === 1 ? "" : "s"} linked to this funnel`
                      : "No products enabled yet — turn on products in Funnel Settings"}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              {subAccountConnectAccId ? "Stripe Connected" : "Connect Stripe"}
            </span>
          </div>

          {products.length > 0 ? (
            <div className="mt-4 space-y-2">
              {products.map((product, idx) => (
                <div
                  key={product.priceId}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-2.5",
                    idx === 0 ? "border-emerald-500/60" : "border-zinc-200"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                        idx === 0
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-zinc-300 bg-white"
                      )}
                    >
                      {idx === 0 && <Check className="h-3 w-3" />}
                    </div>
                    <span className="truncate text-xs font-medium text-zinc-900">
                      {product.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-zinc-700">
                    {formatMoney(product.unitAmount, product.currency)}
                    {product.recurring ? `/${product.interval || "mo"}` : ""}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-white py-6 text-center text-xs text-zinc-500">
              Enable products under Funnel → Settings to display them here
            </div>
          )}

          <p className="mt-4 text-center font-mono text-[10px] text-zinc-500">
            Buyers select items and pay via Stripe Checkout in Preview & Live
            modes
          </p>
        </div>
      ) : (
        /* PREVIEW & LIVE MODE: Step 1 Product Picker -> Step 2 Stripe Embedded Checkout */
        <div className="mx-auto w-full max-w-2xl">
          {clientSecret && subAccountConnectAccId ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setClientSecret("")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 transition-colors hover:text-zinc-950"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change selected products
                </button>
                <span className="font-mono text-[11px] text-zinc-500">
                  {selectedProducts.length} item
                  {selectedProducts.length === 1 ? "" : "s"} in checkout
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <EmbeddedCheckoutProvider
                  key={clientSecret}
                  stripe={getStripe(subAccountConnectAccId)}
                  options={options}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              </div>
            </div>
          ) : loadingProducts ? (
            <div className="flex h-48 w-full items-center justify-center rounded-2xl border border-zinc-200 bg-white">
              <Loading />
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center">
              <ShoppingBag className="mx-auto h-7 w-7 text-zinc-400" />
              <p className="mt-2 text-sm font-medium text-zinc-800">
                No products available
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Enable at least one product in Funnel Settings to accept
                checkout orders.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-5 py-4">
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-zinc-950">
                    Choose your products
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Select one, multiple, or all items below to continue to
                    checkout.
                  </p>
                </div>
                {products.length > 1 && (
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="shrink-0 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
                  >
                    {allSelected ? "Clear all" : "Select all"}
                  </button>
                )}
              </div>

              {/* Selectable Product Cards */}
              <div className="divide-y divide-zinc-100 p-4 space-y-2.5">
                {products.map((product) => {
                  const checked = selectedIds.includes(product.priceId);
                  return (
                    <button
                      key={product.priceId}
                      type="button"
                      onClick={() => toggleProduct(product.priceId)}
                      aria-pressed={checked}
                      className={cn(
                        "flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-150",
                        checked
                          ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600/20"
                          : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                      )}
                    >
                      {/* Checkbox */}
                      <div
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                          checked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-zinc-300 bg-white"
                        )}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </div>

                      {/* Thumbnail */}
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover bg-zinc-100"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-400">
                          <Package className="h-5 w-5" />
                        </div>
                      )}

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-zinc-950">
                            {product.name}
                          </span>
                          <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600">
                            {product.recurring
                              ? `Recurring / ${product.interval || "mo"}`
                              : "One-time"}
                          </span>
                        </div>
                        {product.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500">
                            {product.description}
                          </p>
                        )}
                      </div>

                      {/* Price */}
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-semibold text-zinc-950">
                          {formatMoney(product.unitAmount, product.currency)}
                        </p>
                        {product.recurring && (
                          <p className="text-[10px] text-zinc-500">
                            per {product.interval || "month"}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sticky Footer / Order Summary + CTA */}
              <div className="flex flex-col gap-3 border-t border-zinc-200 bg-zinc-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-zinc-500">
                    {selectedProducts.length === 0
                      ? "Select at least 1 product"
                      : `${selectedProducts.length} of ${products.length} selected`}
                  </p>
                  <div className="flex flex-wrap items-baseline gap-2 font-mono text-base font-semibold text-zinc-950">
                    {summary.oneTime > 0 && (
                      <span>
                        {formatMoney(summary.oneTime, summary.currency)}
                      </span>
                    )}
                    {summary.oneTime > 0 && summary.recurring > 0 && (
                      <span className="text-xs font-normal text-zinc-400">+</span>
                    )}
                    {summary.recurring > 0 && (
                      <span>
                        {formatMoney(summary.recurring, summary.currency)}
                        <span className="text-xs font-normal text-zinc-500">
                          /mo
                        </span>
                      </span>
                    )}
                    {summary.oneTime === 0 && summary.recurring === 0 && (
                      <span className="text-zinc-400">$0.00</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={selectedProducts.length === 0 || creatingSession}
                  onClick={handleStartCheckout}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creatingSession ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Preparing Checkout…
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Continue to Checkout
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </ElementContextMenu>
  );
};

export default Checkout;
