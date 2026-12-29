"use client";

import Loading from "@/components/global/Loading";
import { toast } from "@/components/ui/use-toast";
import { getFunnel, getSubaccountDetails } from "@/lib/queries";
import { getStripe } from "@/lib/stripe/stripe-client";
import { EditorElement, useEditor } from "@/providers/editor/editor-provider";
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { cn } from "@/lib/utils";
import { CreditCard, ShieldCheck } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import ElementToolbar from "./ElementToolbar";

type Props = {
  element: EditorElement;
};

const Checkout = ({ element }: Props) => {
  const { dispatch, state, subAccountId, funnelId } = useEditor();
  const [clientSecret, setClientSecret] = useState("");
  const [livePrices, setLivePrices] = useState<
    { productId: string; recurring: boolean }[]
  >([]);
  const [subAccountConnectAccId, setSubAccountConnectAccId] = useState("");
  const options = useMemo(() => ({ clientSecret }), [clientSecret]);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;
  const shouldMountLiveCheckout =
    state.editor.liveMode || state.editor.previewMode;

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

  useEffect(() => {
    if (!funnelId) return;
    let cancelled = false;
    const fetchData = async () => {
      const funnelData = await getFunnel(funnelId);
      if (cancelled) return;
      try {
        setLivePrices(JSON.parse(funnelData?.liveProducts || "[]"));
      } catch {
        setLivePrices([]);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [funnelId]);

  // Only create a live Stripe Checkout Session in Preview or Published mode
  useEffect(() => {
    if (!shouldMountLiveCheckout) return;
    if (!livePrices.length || !subAccountId || !subAccountConnectAccId) return;

    let cancelled = false;
    const getClientSecret = async () => {
      try {
        const body = JSON.stringify({
          subAccountConnectAccId,
          prices: livePrices,
          subAccountId,
        });
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_URL || "/"}api/stripe/create-checkout-session`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          }
        );
        const responseJson = await response.json();
        if (!responseJson) throw new Error("Something went wrong");
        if (responseJson.error) {
          throw new Error(responseJson.error);
        }
        if (!cancelled && responseJson.clientSecret) {
          setClientSecret(responseJson.clientSecret);
        }
      } catch (error) {
        if (!cancelled) {
          toast({
            open: true,
            className: "z-[100000]",
            variant: "destructive",
            title: "Checkout error",
            description:
              error instanceof Error ? error.message : "Could not load checkout",
          });
        }
      }
    };
    getClientSecret();
    return () => {
      cancelled = true;
    };
  }, [
    shouldMountLiveCheckout,
    livePrices,
    subAccountId,
    subAccountConnectAccId,
  ]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  return (
    <div
      style={element.styles}
      onClick={handleClick}
      className={cn(
        "relative w-full transition-all duration-150",
        isEdit && "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
      )}
    >
      <ElementToolbar element={element} />

      {isEdit ? (
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Stripe Embedded Checkout
                </p>
                <p className="text-xs text-zinc-500">
                  {livePrices.length > 0
                    ? `${livePrices.length} live product${livePrices.length === 1 ? "" : "s"} linked to this funnel`
                    : "No products selected yet — enable products in Funnel Settings"}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              {subAccountConnectAccId ? "Stripe Connected" : "Connect Stripe"}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-white p-4">
              <div className="h-2.5 w-24 rounded bg-zinc-200" />
              <div className="h-6 w-28 rounded bg-zinc-900/90" />
              <div className="pt-2 space-y-2">
                <div className="h-2 w-full rounded bg-zinc-100" />
                <div className="h-2 w-4/5 rounded bg-zinc-100" />
              </div>
            </div>
            <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-white p-4">
              <div className="h-7 w-full rounded-md border border-zinc-200 bg-zinc-50" />
              <div className="h-7 w-full rounded-md border border-zinc-200 bg-zinc-50" />
              <div className="h-8 w-full rounded-md bg-emerald-600" />
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[10px] text-zinc-500">
            Interactive Stripe Checkout loads automatically in Preview and Live
            modes
          </p>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-4">
          {options.clientSecret && subAccountConnectAccId ? (
            <div className="w-full">
              <EmbeddedCheckoutProvider
                stripe={getStripe(subAccountConnectAccId)}
                options={options}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          ) : (
            <div className="flex h-40 w-full items-center justify-center">
              <Loading />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Checkout;
