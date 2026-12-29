"use client";

import React, { useEffect } from "react";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Lane } from "@prisma/client";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { LaneFormSchema } from "@/lib/types";
import {
  getPipelineDetails,
  saveActivityLogsNotification,
  upsertLane,
} from "@/lib/queries";
import { toast } from "../ui/use-toast";
import { useModal } from "@/providers/ModalProvider";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

interface CreateLaneFormProps {
  defaultData?: Lane;
  pipelineId: string;
}

const LaneForm: React.FC<CreateLaneFormProps> = ({
  defaultData,
  pipelineId,
}) => {
  const { setClose } = useModal();
  const router = useRouter();
  const form = useForm<z.infer<typeof LaneFormSchema>>({
    mode: "onChange",
    resolver: zodResolver(LaneFormSchema),
    defaultValues: {
      name: defaultData?.name || "",
    },
  });

  useEffect(() => {
    if (defaultData) {
      form.reset({
        name: defaultData.name || "",
      });
    }
  }, [defaultData, form]);

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof LaneFormSchema>) => {
    if (!pipelineId) return;
    try {
      const response = await upsertLane({
        ...values,
        id: defaultData?.id,
        pipelineId: pipelineId,
        order: defaultData?.order,
      });

      const d = await getPipelineDetails(pipelineId);
      if (!d) return;

      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a lane | ${response?.name}`,
        subAccountId: d.subAccountId,
      });

      toast({
        title: "Saved",
        description: "Lane details updated.",
      });

      router.refresh();
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save lane details.",
      });
    }
    setClose();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          disabled={isSubmitting}
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-xs font-medium text-foreground">
                Lane Name
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Qualified Leads"
                  className="h-9 text-xs border-border/70 bg-background/70"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={setClose}
            disabled={isSubmitting}
            className="h-8 text-xs border-border/80"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={isSubmitting}
            type="submit"
            className="h-8 px-4 text-xs"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Save Lane"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default LaneForm;
