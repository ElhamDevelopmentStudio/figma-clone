"use client";

import { useModal } from "@/providers/ModalProvider";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

type Props = {
  title: string;
  subheading: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  scrollShadow?: boolean;
};

const CustomModal = ({
  children,
  defaultOpen,
  subheading,
  title,
}: Props) => {
  const { isOpen, setClose } = useModal();
  return (
    <Dialog open={isOpen || defaultOpen} onOpenChange={setClose}>
      <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto rounded-2xl border border-border/80 bg-card p-6 shadow-2xl">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
            {title}
          </DialogTitle>
          {subheading && (
            <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
              {subheading}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="mt-2">{children}</div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomModal;
