import FunnelEditor from "@/app/(main)/subaccount/[subAccountId]/funnels/[funnelId]/editor/[funnelPageId]/_components/funnel-editor";
import { getDomainContent } from "@/lib/queries";
import EditorProvider from "@/providers/editor/editor-provider";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";

export async function generateMetadata(props: {
  params: Promise<{ domain: string; path: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const domainData = await getDomainContent(params.domain.slice(0, -1));
  const pageData = domainData?.FunnelPages.find(
    (page) => page.pathName === params.path
  );
  if (!pageData) return {};

  const title = pageData.seoTitle || pageData.name || domainData?.name || "Projex";
  const description = pageData.seoDescription || domainData?.description || undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(pageData.ogImage ? { images: [{ url: pageData.ogImage }] } : {}),
    },
  };
}

const Page = async (props: {
  params: Promise<{ domain: string; path: string }>;
}) => {
  const params = await props.params;
  const domainData = await getDomainContent(params.domain.slice(0, -1));
  const pageData = domainData?.FunnelPages.find(
    (page) => page.pathName === params.path
  );

  if (!pageData || !domainData) return notFound();

  return (
    <EditorProvider
      subAccountId={domainData.subAccountId}
      pageDetails={pageData}
      funnelId={domainData.id}
    >
      {pageData.customCss && (
        <style dangerouslySetInnerHTML={{ __html: pageData.customCss }} />
      )}
      <FunnelEditor funnelPageId={pageData.id} liveMode={true} />
    </EditorProvider>
  );
};

export default Page;
