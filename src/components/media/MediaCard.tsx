"use client";

import { Media } from "@prisma/client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Copy, MoreHorizontal, Trash2, X } from "lucide-react";
import Image from "next/image";
import { deleteMedia, saveActivityLogsNotification } from "@/lib/queries";
import { toast } from "sonner";

type Props = { file: Media };

const MediaCard = ({ file }: Props) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  return (
    <AlertDialog>
      <DropdownMenu>
        <article className="group overflow-hidden rounded-xl border border-border/60 bg-card/80 transition-all duration-150 hover:border-border hover:bg-card">
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <div className="relative aspect-video w-full cursor-pointer overflow-hidden bg-muted/40">
                <Image
                  src={file.link}
                  alt={file.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-4 z-50 m-auto flex max-h-[85vh] max-w-4xl items-center justify-center rounded-xl border border-border/60 bg-card p-3 shadow-2xl">
                <Dialog.Title className="sr-only">{file.name}</Dialog.Title>
                <div className="relative h-full w-full min-h-[300px]">
                  <Image
                    src={file.link}
                    alt={file.name}
                    fill
                    className="object-contain"
                  />
                </div>
                <Dialog.Close className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-background/80 text-foreground transition-colors hover:bg-muted">
                  <X className="h-4 w-4" />
                </Dialog.Close>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <div className="flex items-start justify-between gap-2 p-3">
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-[13px] font-medium text-foreground">
                {file.name}
              </p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {new Date(file.createdAt).toLocaleDateString()}
              </p>
            </div>

            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="File actions"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
          </div>

          <DropdownMenuContent align="end" className="w-44 z-50">
            <DropdownMenuItem
              className="flex items-center gap-2 text-xs"
              onClick={() => {
                navigator.clipboard.writeText(file.link);
                toast("Copied to clipboard");
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy image link
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="flex items-center gap-2 text-xs text-destructive focus:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
                Delete file
              </DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </article>
      </DropdownMenu>

      <AlertDialogContent className="border-border/70 bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &ldquo;{file.name}&rdquo;?</AlertDialogTitle>
          <AlertDialogDescription>
            This file will be permanently removed and any funnel pages linking
            to it will no longer be able to load it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={async () => {
              setLoading(true);
              try {
                const response = await deleteMedia(file.id);
                await saveActivityLogsNotification({
                  agencyId: undefined,
                  description: `Deleted a media file | ${response?.name}`,
                  subAccountId: response.subAccountId,
                });
                toast.success("Deleted file", {
                  description: "Successfully removed the media asset.",
                });
                router.refresh();
              } catch {
                toast.error("Could not delete file");
              } finally {
                setLoading(false);
              }
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default MediaCard;
