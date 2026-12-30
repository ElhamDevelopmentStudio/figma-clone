import { db } from "@/lib/db";
import LivePageRenderer from "@/components/funnel/LivePageRenderer";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import Script from "next/script";
import React, { cache } from "react";

const getPublishedSubPage = cache(
  async (subDomainName: string, pathName: string) => {
    return db.funnel.findUnique({
      where: { subDomainName },
      select: {
        id: true,
        name: true,
        description: true,
        subAccountId: true,
        FunnelPages: {
          where: { pathName },
          take: 1,
        },
      },
    });
  }
);

export async function generateMetadata(props: {
  params: Promise<{ domain: string; path: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const domainData = await getPublishedSubPage(
    params.domain.slice(0, -1),
    params.path
  );
  const pageData = domainData?.FunnelPages[0];
  if (!pageData) return {};

  const title =
    pageData.seoTitle || pageData.name || domainData?.name || "Projex";
  const description =
    pageData.seoDescription || domainData?.description || undefined;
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
  const domainData = await getPublishedSubPage(
    params.domain.slice(0, -1),
    params.path
  );
  const pageData = domainData?.FunnelPages[0];

  if (!pageData || !domainData) return notFound();

  after(async () => {
    try {
      await db.funnelPage.update({
        where: { id: pageData.id },
        data: { visits: { increment: 1 } },
      });
    } catch {
      // ignore visit counter failures
    }
  });

  return (
    <>
      {pageData.customHeadScript && (
        <Script
          id={`custom-head-script-${pageData.id}`}
          strategy="afterInteractive"
        >
          {pageData.customHeadScript}
        </Script>
      )}
      <LivePageRenderer
        contentJson={pageData.content}
        customCss={pageData.customCss}
      />
    </>
  );
};

export default Page;
