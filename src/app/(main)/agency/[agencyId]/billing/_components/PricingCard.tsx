"use client";

import SubscriptionFormWrapper from "@/components/forms/subscription-form/SubscriptionFormWrapper";
import CustomModal from "@/components/global/CustomModal";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PricesList } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React from "react";

type Props = {
  features: string[];
  buttonCta: string;
  title: string;
  description: string;
  amt: string;
  duration: string;
  highlightTitle: string;
  highlightDescription: string;
  customerId: string;
  prices: PricesList["data"];
  planExists: boolean;
};

const PricingCard = ({
  amt,
  buttonCta,
  customerId,
  description,
  duration,
  features,
  highlightDescription,
  highlightTitle,
  planExists,
  prices,
  title,
}: Props) => {
  const { setOpen } = useModal();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");

  const handleManagePlan = async () => {
    setOpen(
      <CustomModal
        title="Manage Your Plan"
        subheading="You can change your plan at any time from billing settings"
      >
        <SubscriptionFormWrapper
          customerId={customerId}
          planExists={planExists}
        />
      </CustomModal>,
      async () => ({
        plans: {
          defaultPriceId: plan ? plan : "",
          plans: prices,
        },
      })
    );
  };

  return (
    <Card className="flex flex-col justify-between border-border/60 bg-card/80 shadow-none">
      <div>
        <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
          </div>
          <div className="shrink-0 text-right">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {amt}
            </span>
            <span className="ml-1 text-xs text-muted-foreground">
              {duration}
            </span>
          </div>
        </CardHeader>
        {features.length > 0 && (
          <CardContent className="pb-4">
            <ul className="space-y-2">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </div>
      <CardFooter className="pt-2">
        <div className="flex w-full flex-col justify-between gap-3 rounded-lg border border-border/60 bg-muted/20 p-3.5 sm:flex-row sm:items-center">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">
              {highlightTitle}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {highlightDescription}
            </p>
          </div>
          <Button
            size="sm"
            className="h-8 shrink-0 px-3 text-xs sm:w-fit w-full"
            onClick={handleManagePlan}
          >
            {buttonCta}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default PricingCard;
