"use client";

import { toast as sonnerToast } from "sonner";

type ToastVariant = "default" | "destructive";

type ToastOptions = {
  title?: string;
  description?: string;
  variant?: ToastVariant;
  open?: boolean;
  className?: string;
};

function toast({ title, description, variant }: ToastOptions) {
  const message = title || description || "";
  const opts = title && description ? { description } : undefined;
  const id =
    variant === "destructive"
      ? sonnerToast.error(message, opts)
      : sonnerToast(message, opts);
  return {
    id: String(id),
    dismiss: () => sonnerToast.dismiss(id),
    update: () => {},
  };
}

function useToast() {
  return {
    toasts: [] as any[],
    toast,
    dismiss: (toastId?: string) => sonnerToast.dismiss(toastId),
  };
}

export { useToast, toast };
