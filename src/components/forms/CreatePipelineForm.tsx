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
import { Pipeline } from "@prisma/client";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CreatePipelineFormSchema } from "@/lib/types";
import { saveActivityLogsNotification, upsertPipeline } from "@/lib/queries";
import { toast } from "../ui/use-toast";
import { useModal } from "@/providers/ModalProvider";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

interface CreatePipelineFormProps {
  defaultData?: Pipeline;
  subAccountId: string;
}

const CreatePipelineForm: React.FC<CreatePipelineFormProps> = ({
  defaultData,
  subAccountId,
}) => {
  const { setClose } = useModal();
  const router = useRouter();
  const form = useForm<z.infer<typeof CreatePipelineFormSchema>>({
    mode: "onChange",
    resolver: zodResolver(CreatePipelineFormSchema),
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

  const onSubmit = async (values: z.infer<typeof CreatePipelineFormSchema>) => {
    if (!subAccountId) return;
    try {
      const response = await upsertPipeline({
        ...values,
        id: defaultData?.id,
        subAccountId: subAccountId,
      });

      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a pipeline | ${response?.name}`,
        subAccountId: subAccountId,
      });

      toast({
        title: "Saved",
        description: "Pipeline details saved.",
      });
      router.refresh();
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save pipeline details.",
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
                Pipeline Name
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Q4 Enterprise Deals"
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
              "Save Pipeline"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CreatePipelineForm;
