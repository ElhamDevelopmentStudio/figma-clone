import { db } from "@/lib/db";
import { constructMetadata } from "@/lib/utils";
import { redirect } from "next/navigation";
import React from "react";

type Props = {
  params: Promise<{ subAccountId: string }>;
};

const Pipelines = async (props: Props) => {
  const params = await props.params;
  const pipelineExists = await db.pipeline.findFirst({
    where: { subAccountId: params.subAccountId },
  });

  if (pipelineExists)
    return redirect(
      `/subaccount/${params.subAccountId}/pipelines/${pipelineExists.id}`
    );

  try {
    const response = await db.pipeline.create({
      data: { name: "First Pipeline", subAccountId: params.subAccountId },
    });
    return redirect(
      `/subaccount/${params.subAccountId}/pipelines/${response.id}`
    );
  } catch (error) {
    console.log("[PIPELINES_FIRST_PIPELINE_ERROR] ", error);
  }

  return <div>Pipelines</div>;
};

export default Pipelines;

export const metadata = constructMetadata({
  title: "Pipelines - Projex",
});
