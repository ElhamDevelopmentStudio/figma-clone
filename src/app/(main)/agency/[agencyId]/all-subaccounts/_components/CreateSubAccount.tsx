"use client";
import SubAccountDetails from "@/components/forms/SubaccountDetails";
import CustomModal from "@/components/global/CustomModal";
import { Button } from "@/components/ui/button";
import { useModal } from "@/providers/ModalProvider";
import { Agency, AgencySidebarOption, SubAccount, User } from "@prisma/client";
import { PlusCircleIcon } from "lucide-react";
import React from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  user: User & {
    Agency:
      | (
          | Agency
          | (null & {
              SubAccount: SubAccount[];
              SideBarOption: AgencySidebarOption[];
            })
        )
      | null;
  };
  id: string;
  className: string;
};

const CreateSubAccount = ({ user, id, className }: Props) => {
  const { setOpen } = useModal();
  const agencyDetails = user.Agency;

  if (!agencyDetails) return;

  return (
    <Button
      size="sm"
      className={twMerge("flex items-center gap-1.5", className)}
      onClick={() => {
        setOpen(
          <CustomModal
            title="Create a Sub Account"
            subheading="You can switch between accounts"
          >
            <SubAccountDetails
              agencyDetails={agencyDetails}
              userId={user.id}
              userName={user.name}
            />
          </CustomModal>
        );
      }}
    >
      <PlusCircleIcon className="h-3.5 w-3.5" />
      New Sub Account
    </Button>
  );
};

export default CreateSubAccount;
