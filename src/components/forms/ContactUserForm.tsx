"use client";

import { ContactUserFormSchema } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { saveActivityLogsNotification, upsertContact } from "@/lib/queries";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

type Props = {
  subAccountId: string;
};

const ContactUserForm = ({ subAccountId }: Props) => {
  const { setClose, data } = useModal();
  const router = useRouter();

  const form = useForm<z.infer<typeof ContactUserFormSchema>>({
    mode: "onChange",
    resolver: zodResolver(ContactUserFormSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  useEffect(() => {
    if (data.contact) {
      form.reset(data.contact);
    }
  }, [data, form]);

  const handleSubmit = async (
    values: z.infer<typeof ContactUserFormSchema>
  ) => {
    try {
      const response = await upsertContact({
        email: values.email,
        subAccountId: subAccountId,
        name: values.name,
      });
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a contact | ${response?.name}`,
        subAccountId: subAccountId,
      });
      toast({
        title: "Saved",
        description: "Contact details have been saved.",
      });
      setClose();
      router.refresh();
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save contact details.",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          disabled={isSubmitting}
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-xs font-medium text-foreground">
                Contact Name
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Jane Cooper"
                  className="h-9 text-xs border-border/70 bg-background/70"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />

        <FormField
          disabled={isSubmitting}
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-xs font-medium text-foreground">
                Contact Email
              </FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="jane@company.com"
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
              "Save Contact"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ContactUserForm;
