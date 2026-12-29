import React from "react";

type Props = {
  children: React.ReactNode;
};

const BlurPage = ({ children }: Props) => {
  return (
    <div
      className="h-full w-full overflow-y-auto px-4 py-6 sm:px-6"
      id="blur-page"
    >
      {children}
    </div>
  );
};

export default BlurPage;
