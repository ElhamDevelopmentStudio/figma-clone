import { FileIcon, X } from "lucide-react";
import Image from "next/image";
import React from "react";
import { Button } from "../ui/button";
import { UploadDropzone } from "@/lib/Uploadthing";

type Props = {
  apiEndpoint: "agencyLogo" | "avatar" | "subaccountLogo";
  onChange: (url?: string) => void;
  value?: string;
};

const FileUpload = ({ apiEndpoint, onChange, value }: Props) => {
  const type = value?.split(".").pop();

  if (value) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/70 p-3">
        <div className="flex min-w-0 items-center gap-3">
          {type !== "pdf" ? (
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-card">
              <Image
                src={value}
                alt="Uploaded file"
                className="object-contain p-1"
                fill
                sizes="56px"
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-card">
              <FileIcon className="h-5 w-5 text-primary" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {type === "pdf" ? "Uploaded PDF" : "Image uploaded"}
            </p>
            {type === "pdf" ? (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-primary hover:underline"
              >
                View PDF
              </a>
            ) : (
              <p className="truncate font-mono text-[10px] text-muted-foreground">
                Ready to save
              </p>
            )}
          </div>
        </div>
        <Button
          onClick={() => onChange("")}
          variant="ghost"
          size="sm"
          type="button"
          className="h-8 gap-1 px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="h-3.5 w-3.5" />
          Remove
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-dashed border-border/80 bg-background/50">
      <UploadDropzone
        endpoint={apiEndpoint}
        appearance={{
          container: "border-none py-4 px-3 mt-0",
          label: "text-xs font-medium text-foreground hover:text-primary",
          allowedContent: "text-[11px] text-muted-foreground",
          button:
            "h-8 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground ut-ready:bg-primary ut-uploading:bg-primary/70",
          uploadIcon: "h-7 w-7 text-muted-foreground",
        }}
        onClientUploadComplete={(res) => {
          onChange(res?.[0].url);
        }}
        onUploadError={(error: Error) => {
          console.log(error);
        }}
      />
    </div>
  );
};

export default FileUpload;
