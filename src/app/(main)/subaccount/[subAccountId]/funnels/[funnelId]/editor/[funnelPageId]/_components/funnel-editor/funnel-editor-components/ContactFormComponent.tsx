"use client";

import ContactForm from "@/components/forms/ContactForm";
import { toast } from "@/components/ui/use-toast";
import { triggerSubaccountAutomationsAction } from "@/lib/automations/actions";
import {
  getFunnel,
  saveActivityLogsNotification,
  upsertContact,
} from "@/lib/queries";
import { ContactUserFormSchema } from "@/lib/types";
import { EditorElement, useEditor } from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import React from "react";
import { z } from "zod";
import ElementToolbar from "./ElementToolbar";

type Props = {
  element: EditorElement;
};

const ContactFormComponent = ({ element }: Props) => {
  const { dispatch, state, subAccountId, funnelId, pageDetails } = useEditor();
  const router = useRouter();

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;

  const content = !Array.isArray(element.content) ? element.content : {};

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEdit) return;
    dispatch({
      type: "CHANGE_CLICKED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  const goToNextPage = async () => {
    if (!state.editor.liveMode) return;
    const funnelPages = await getFunnel(funnelId);
    if (!funnelPages || !pageDetails) return;
    if (funnelPages.FunnelPages.length > pageDetails.order + 1) {
      const nextPage = funnelPages.FunnelPages.find(
        (page) => page.order === pageDetails.order + 1
      );
      if (!nextPage) return;
      router.replace(
        `${process.env.NEXT_PUBLIC_SCHEME}${funnelPages.subDomainName}.${process.env.NEXT_PUBLIC_DOMAIN}/${nextPage.pathName}`
      );
    }
  };

  const onFormSubmit = async (
    values: z.infer<typeof ContactUserFormSchema>
  ) => {
    if (!state.editor.liveMode && !state.editor.previewMode) return;

    try {
      const response = await upsertContact({
        ...values,
        subAccountId,
      });
      await saveActivityLogsNotification({
        agencyId: undefined,
        description: `A New contact signed up | ${response?.name}`,
        subAccountId,
      });
      await triggerSubaccountAutomationsAction({
        subAccountId,
        triggerType: "CONTACT_FORM",
        payload: {
          name: values.name,
          email: values.email,
          contactId: response?.id,
          funnelId,
          source: "funnel_contact_form",
        },
      });
      toast({
        title: "Success",
        description: "Successfully saved your info",
      });
      await goToNextPage();
    } catch {
      toast({
        variant: "destructive",
        title: "Failed",
        description: "Could not save your information",
      });
    }
  };

  return (
    <div
      style={element.styles}
      onClick={handleClick}
      className={cn(
        "relative flex w-full items-center justify-center transition-all duration-150",
        isEdit && "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
        isSelected && "ring-2 ring-primary"
      )}
    >
      <ElementToolbar element={element} />

      <div className={cn("w-full flex justify-center", isEdit && "pointer-events-none")}>
        <ContactForm
          title={content.formTitle || "Want a free quote? We can help you"}
          subTitle={content.formDescription || "Contact Us"}
          buttonText={content.formButton || "Get a free quote!"}
          apiCall={onFormSubmit}
        />
      </div>
    </div>
  );
};

export default ContactFormComponent;
