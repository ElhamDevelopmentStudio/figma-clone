"use client";

import { toast } from "@/components/ui/use-toast";
import { triggerSubaccountAutomationsAction } from "@/lib/automations/actions";
import {
  getFunnel,
  saveActivityLogsNotification,
  upsertContact,
} from "@/lib/queries";
import {
  EditorElement,
  getEffectiveStyles,
  useEditor,
} from "@/providers/editor/editor-provider";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import ElementToolbar from "./ElementToolbar";
import ElementContextMenu from "./ElementContextMenu";

type Props = {
  element: EditorElement;
};

const ContactFormComponent = ({ element }: Props) => {
  const { dispatch, state, subAccountId, funnelId, pageDetails } = useEditor();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isEdit = !state.editor.liveMode && !state.editor.previewMode;
  const isSelected = isEdit && state.editor.selectedElement.id === element.id;
  const isHiddenOnCurrentDevice = Boolean(
    element.hidden || element.hiddenOn?.includes(state.editor.device)
  );

  if (!isEdit && element.hidden) return null;

  const content = !Array.isArray(element.content) ? element.content : {};
  const effectiveStyles = isEdit
    ? getEffectiveStyles(element, state.editor.device)
    : element.styles;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) return;
    if (!name.trim() || !email.trim()) {
      toast({
        variant: "destructive",
        title: "Required fields",
        description: "Please enter your name and email.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await upsertContact({
        name: name.trim(),
        email: email.trim(),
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
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          company: company.trim() || undefined,
          message: message.trim() || undefined,
          contactId: response?.id,
          funnelId,
          source: "funnel_contact_form",
        },
      });
      setSubmitted(true);
      toast({
        title: "Success",
        description: content.successMessage || "Successfully saved your info",
      });
      await goToNextPage();
    } catch {
      toast({
        variant: "destructive",
        title: "Failed",
        description: "Could not save your information",
      });
    } finally {
      setSubmitting(false);
    }
  };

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
          "relative flex w-full items-center justify-center transition-all duration-150",
          isEdit &&
            "cursor-pointer rounded-xl hover:ring-1 hover:ring-primary/45",
          isSelected && "ring-2 ring-primary",
          isEdit && isHiddenOnCurrentDevice && "opacity-35"
        )}
      >
        <ElementToolbar element={element} />

        <div
          className={cn(
            "w-full max-w-[500px] rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-950 shadow-sm",
            isEdit && "pointer-events-none"
          )}
        >
          {submitted ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
              <h3 className="text-lg font-semibold text-zinc-950">
                Thank you!
              </h3>
              <p className="text-sm text-zinc-500">
                {content.successMessage || "We received your inquiry."}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight text-zinc-950">
                  {content.formTitle || "Want a free quote? We can help you"}
                </h3>
                <p className="text-sm text-zinc-500">
                  {content.formDescription || "Contact Us"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-700">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 text-sm text-zinc-950 outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 text-sm text-zinc-950 outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                {content.showPhone && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-700">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 text-sm text-zinc-950 outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                )}

                {content.showCompany && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-700">
                      Company
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Inc."
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 text-sm text-zinc-950 outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                )}

                {content.showMessage && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-zinc-700">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your project…"
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 text-sm text-zinc-950 outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {content.formButton || "Get a free quote!"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </ElementContextMenu>
  );
};

export default ContactFormComponent;
