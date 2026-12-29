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
} from "../ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "../ui/use-toast";
import { FunnelPage } from "@prisma/client";
import { FunnelPageSchema } from "@/lib/types";
import {
  deleteFunnelePage,
  getFunnels,
  saveActivityLogsNotification,
  upsertFunnelPage,
} from "@/lib/queries";
import { useRouter } from "next/navigation";
import { v4 } from "uuid";
import { CopyPlus, Info, Loader2, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface CreateFunnelPageProps {
  defaultData?: FunnelPage;
  funnelId: string;
  order: number;
  subaccountId: string;
}

const CreateFunnelPage: React.FC<CreateFunnelPageProps> = ({
  defaultData,
  funnelId,
  order,
  subaccountId,
}) => {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof FunnelPageSchema>>({
    resolver: zodResolver(FunnelPageSchema),
    mode: "onChange",
    defaultValues: {
      name: defaultData?.name || "",
      pathName: defaultData?.pathName || "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  useEffect(() => {
    if (defaultData) {
      form.reset({
        name: defaultData.name,
        pathName: defaultData.pathName,
      });
    }
  }, [defaultData, form]);

  const onSubmit = async (values: z.infer<typeof FunnelPageSchema>) => {
    if (order !== 0 && !values.pathName) {
      return form.setError("pathName", {
        message:
          "Pages other than the first step require a path name (e.g. 'checkout').",
      });
    }
    try {
      const response = await upsertFunnelPage(
        subaccountId,
        {
          ...values,
          id: defaultData?.id || v4(),
          order: defaultData?.order ?? order,
          pathName: values.pathName || "",
        },
        funnelId
      );

      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a funnel page | ${response?.name}`,
        subAccountId: subaccountId,
      });

      toast({
        title: "Saved",
        description: "Funnel step details updated.",
      });
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save funnel step details.",
      });
    }
  };

  const handleDelete = async () => {
    if (!defaultData?.id) return;
    const response = await deleteFunnelePage(defaultData.id);
    await saveActivityLogsNotification({
      agencyId: undefined,
      description: `Deleted a funnel page | ${response?.name}`,
      subAccountId: subaccountId,
    });
    toast({
      title: "Deleted",
      description: "Funnel step has been removed.",
    });
    router.refresh();
  };

  const handleDuplicate = async () => {
    if (!defaultData) return;
    const response = await getFunnels(subaccountId);
    const lastFunnelPage = response.find(
      (funnel) => funnel.id === funnelId
    )?.FunnelPages.length;

    await upsertFunnelPage(
      subaccountId,
      {
        ...defaultData,
        id: v4(),
        order: lastFunnelPage ? lastFunnelPage : 0,
        visits: 0,
        name: `${defaultData.name} Copy`,
        pathName: `${defaultData.pathName || "page"}-copy`,
        content: defaultData.content,
      },
      funnelId
    );
    toast({
      title: "Duplicated",
      description: "Created a copy of this funnel step.",
    });
    router.refresh();
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-foreground">
            Step Configuration
          </h3>
          <p className="text-xs text-muted-foreground">
            Configure this step&apos;s display name and URL slug. Drag steps on
            the left to change their sequence.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                disabled={isSubmitting}
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-foreground">
                      Page Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Landing Page"
                        className="h-9 text-xs border-border/70 bg-card/70"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isSubmitting || order === 0}
                control={form.control}
                name="pathName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                      URL Path
                      {order === 0 && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary cursor-default">
                              Root /
                              <Info className="h-2.5 w-2.5" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            Step 01 always serves at the funnel&apos;s root path.
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                          /
                        </span>
                        <Input
                          placeholder={order === 0 ? "" : "about"}
                          className="h-9 pl-6 font-mono text-xs border-border/70 bg-card/70"
                          {...field}
                          value={field.value?.toLowerCase() ?? ""}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
              <div className="flex items-center gap-2">
                {defaultData?.id && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleDelete}
                      className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleDuplicate}
                      className="h-8 gap-1.5 px-2.5 text-xs border-border/70"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                      Duplicate
                    </Button>
                  </>
                )}
              </div>

              <Button
                size="sm"
                className="h-8 px-4 text-xs"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </TooltipProvider>
  );
};

export default CreateFunnelPage;
