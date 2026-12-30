"use client";

import CreateFunnelPage from "@/components/forms/FunnelPage";
import CustomModal from "@/components/global/CustomModal";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { upsertFunnelPage } from "@/lib/queries";
import { FunnelsForSubAccount } from "@/lib/types";
import { useModal } from "@/providers/ModalProvider";
import { FunnelPage } from "@prisma/client";
import {
  Copy,
  ExternalLink,
  Eye,
  GitCommitVertical,
  Paintbrush,
  Plus,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import Link from "next/link";
import { toast as sonnerToast } from "sonner";
import FunnelStepCard from "./FunnelStepCard";

type Props = {
  funnel: FunnelsForSubAccount;
  subaccountId: string;
  pages: FunnelPage[];
  funnelId: string;
};

const FunnelSteps = ({ funnel, funnelId, pages, subaccountId }: Props) => {
  const [pagesState, setPagesState] = useState(pages);
  const [clickedPage, setClickedPage] = useState<FunnelPage | undefined>(
    pages[0]
  );
  const { setOpen } = useModal();

  useEffect(() => {
    setPagesState(pages);
    if (pages.length > 0) {
      setClickedPage((prev) =>
        prev ? pages.find((p) => p.id === prev.id) || pages[0] : pages[0]
      );
    } else {
      setClickedPage(undefined);
    }
  }, [pages]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = pagesState.findIndex((p) => p.id === active.id);
    const newIndex = pagesState.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const prevOrder = pagesState;
    const newPageOrder = arrayMove(pagesState, oldIndex, newIndex).map(
      (page, idx) => ({ ...page, order: idx })
    );

    setPagesState(newPageOrder);
    try {
      await Promise.all(
        newPageOrder.map((page, index) =>
          upsertFunnelPage(
            subaccountId,
            {
              id: page.id,
              order: index,
              name: page.name,
            },
            funnelId
          )
        )
      );
      sonnerToast.success("Saved step order");
    } catch (error) {
      console.error(error);
      setPagesState(prevOrder);
      sonnerToast.error("Could not save page order");
    }
  };

  const openCreateModal = () => {
    setOpen(
      <CustomModal
        title="Add a Funnel Step"
        subheading="Steps run sequentially from top to bottom. You can drag to reorder them anytime."
      >
        <CreateFunnelPage
          subaccountId={subaccountId}
          funnelId={funnelId}
          order={pagesState.length}
        />
      </CustomModal>
    );
  };

  const activeIndex = clickedPage
    ? pagesState.findIndex((p) => p.id === clickedPage.id)
    : -1;

  const livePageUrl = clickedPage
    ? `${process.env.NEXT_PUBLIC_SCHEME || "http://"}${funnel.subDomainName}.${process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000"}/${clickedPage.pathName || ""}`
    : "";

  return (
    <AlertDialog>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left Column: Funnel Step Sequence */}
        <aside className="lg:col-span-4 rounded-2xl border border-border/80 bg-background/70 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <GitCommitVertical className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Funnel Flow
              </h2>
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
                {pagesState.length}
              </span>
            </div>
            <Button
              size="sm"
              onClick={openCreateModal}
              className="h-7 gap-1 px-2.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Step
            </Button>
          </div>

          {pagesState.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={pagesState.map((p) => p.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {pagesState.map((page, idx) => (
                    <div key={page.id} onClick={() => setClickedPage(page)}>
                      <FunnelStepCard
                        funnelPage={page}
                        index={idx}
                        activePage={page.id === clickedPage?.id}
                      />
                    </div>
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 px-4 py-10 text-center space-y-2">
              <p className="text-xs font-medium text-foreground">
                No funnel steps yet
              </p>
              <p className="text-[11px] text-muted-foreground">
                Add your first landing or checkout step to begin.
              </p>
            </div>
          )}

          <p className="text-[11px] text-muted-foreground">
            Drag any step to reorder your funnel sequence. Step 01 serves as the
            default root route.
          </p>
        </aside>

        {/* Right Column: Selected Step Studio & Settings */}
        <section className="lg:col-span-8">
          {clickedPage ? (
            <div className="rounded-2xl border border-border/80 bg-background/70 overflow-hidden">
              {/* Step Header */}
              <div className="flex flex-col gap-4 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    <span className="text-primary">
                      Step {String(Math.max(0, activeIndex) + 1).padStart(2, "0")}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {clickedPage.visits || 0} visits
                    </span>
                  </div>
                  <h2 className="truncate text-xl font-semibold tracking-tight text-foreground">
                    {clickedPage.name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={livePageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview Live
                  </a>
                  <Link
                    href={`/subaccount/${subaccountId}/funnels/${funnelId}/editor/${clickedPage.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Paintbrush className="h-3.5 w-3.5" />
                    Open Visual Editor
                  </Link>
                </div>
              </div>

              {/* Browser Frame Preview Card */}
              <div className="border-b border-border/70 bg-card/40 p-5">
                <div className="overflow-hidden rounded-xl border border-border/80 bg-background">
                  {/* Browser Address Bar */}
                  <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-card/80 px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-500/40" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-500/40" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-500/40" />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md border border-border/70 bg-background/80 px-2.5 py-1">
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        {livePageUrl}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(livePageUrl);
                          sonnerToast("Copied step URL", {
                            description: livePageUrl,
                          });
                        }}
                        aria-label="Copy step URL"
                        className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Clickable Canvas Preview Launcher */}
                  <Link
                    href={`/subaccount/${subaccountId}/funnels/${funnelId}/editor/${clickedPage.id}`}
                    className="group relative flex h-44 w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-muted/30 to-background p-6 transition-colors hover:from-primary/[0.06]"
                  >
                    <div className="grid w-full max-w-md grid-cols-12 gap-2.5 opacity-45 transition-opacity group-hover:opacity-25">
                      <div className="col-span-12 h-5 rounded bg-muted" />
                      <div className="col-span-7 h-20 rounded-lg bg-muted" />
                      <div className="col-span-5 space-y-2">
                        <div className="h-3 w-3/4 rounded bg-muted" />
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="h-3 w-2/3 rounded bg-muted" />
                        <div className="h-5 w-1/2 rounded bg-primary/40" />
                      </div>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-card/95 px-4 py-2 text-xs font-medium text-foreground shadow-lg transition-transform duration-150 group-hover:scale-[1.03] group-hover:border-primary/50">
                        <Paintbrush className="h-3.5 w-3.5 text-primary" />
                        Launch Visual Editor
                      </span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Inline Step Configuration Form */}
              <div className="p-5">
                <CreateFunnelPage
                  subaccountId={subaccountId}
                  defaultData={clickedPage}
                  funnelId={funnelId}
                  order={clickedPage.order || 0}
                />
              </div>
            </div>
          ) : (
            <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/40 p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Select or create a step
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create your first funnel page to edit its route and open the
                visual editor.
              </p>
              <Button
                size="sm"
                onClick={openCreateModal}
                className="mt-4 h-8 gap-1.5 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </Button>
            </div>
          )}
        </section>
      </div>
    </AlertDialog>
  );
};

export default FunnelSteps;
