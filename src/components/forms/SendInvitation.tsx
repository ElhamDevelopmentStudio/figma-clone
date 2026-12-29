"use client";

import React from "react";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import {
  saveActivityLogsNotification,
  sendInvitation,
} from "../../lib/queries";
import { useToast } from "../ui/use-toast";
import { useModal } from "@/providers/ModalProvider";
import { Loader2 } from "lucide-react";

interface SendInvitationProps {
  agencyId: string;
}

const SendInvitation: React.FC<SendInvitationProps> = ({ agencyId }) => {
  const { toast } = useToast();
  const { setClose } = useModal();

  const userDataSchema = z.object({
    email: z.string().email(),
    role: z.enum(["AGENCY_ADMIN", "SUBACCOUNT_USER", "SUBACCOUNT_GUEST"]),
  });

  const form = useForm<z.infer<typeof userDataSchema>>({
    resolver: zodResolver(userDataSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      role: "SUBACCOUNT_USER",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof userDataSchema>) => {
    try {
      const res = await sendInvitation(values.role, values.email, agencyId);
      await saveActivityLogsNotification({
        agencyId: agencyId,
        description: `Invited ${res.email}`,
        subAccountId: undefined,
      });
      toast({
        title: "Invitation sent",
        description: `Sent an invitation to ${res.email}.`,
      });
      setClose();
    } catch (error) {
      console.log(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not send invitation.",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          disabled={isSubmitting}
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-xs font-medium text-foreground">
                Email Address
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="teammate@company.com"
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
          name="role"
          render={({ field }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-xs font-medium text-foreground">
                Role
              </FormLabel>
              <Select
                onValueChange={(value) => field.onChange(value)}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger className="h-9 text-xs border-border/70 bg-background/70">
                    <SelectValue placeholder="Select user role..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="AGENCY_ADMIN">Agency Admin</SelectItem>
                  <SelectItem value="SUBACCOUNT_USER">
                    Sub Account Member
                  </SelectItem>
                  <SelectItem value="SUBACCOUNT_GUEST">
                    Sub Account Guest
                  </SelectItem>
                </SelectContent>
              </Select>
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
              "Send Invitation"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default SendInvitation;
