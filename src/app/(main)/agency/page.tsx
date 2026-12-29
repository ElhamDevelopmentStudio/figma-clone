import AgencyDetails from "@/components/forms/AgencyDetails";
import { getAuthUserDetails, verifyAndAcceptInvitation } from "@/lib/queries";
import { constructMetadata } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Plan } from "@prisma/client";
import { redirect } from "next/navigation";
import React from "react";

const Page = async (
  props: {
    searchParams: Promise<{ plan: Plan; state: string; code: string }>;
  }
) => {
  const searchParams = await props.searchParams;
  const agencyId = await verifyAndAcceptInvitation();
  console.log(agencyId);

  //Here we're gonna get user details and see what access they have and see where should we route them.
  const user = await getAuthUserDetails();

  if (agencyId) {
    if (user?.role === "SUBACCOUNT_GUEST" || user?.role === "SUBACCOUNT_USER") {
      return redirect("subaccount");
    } else if (user?.role === "AGENCY_ADMIN" || user?.role === "AGENCY_OWNER") {
      if (searchParams.plan) {
        return redirect(
          `/agency/${agencyId}/billing?plan=${searchParams.plan}`
        );
      }
      if (searchParams.state) {
        const statePath = searchParams.state.split("___")[0];
        const stateAgencyId = searchParams.state.split("___")[1];
        if (!stateAgencyId) return <div>Not Authorized</div>;
        return redirect(
          `/agency/${stateAgencyId}/${statePath}?code=${searchParams.code}`
        );
      } else return redirect(`/agency/${agencyId}`);
    } else {
      return <div>Not Authorized</div>;
    }
  }

  const authUser = await currentUser();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-3xl space-y-6 rounded-xl border border-border/60 bg-card/80 p-6 sm:p-8">
        <div className="space-y-1 border-b border-border/60 pb-5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Create your agency
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Set up your agency profile to start managing sub accounts, funnels,
            and billing.
          </p>
        </div>
        <AgencyDetails
          data={{ companyEmail: authUser?.emailAddresses[0].emailAddress }}
        />
      </div>
    </div>
  );
};

export default Page;

export const metadata = constructMetadata({
  title: "Agency - Projex",
});
