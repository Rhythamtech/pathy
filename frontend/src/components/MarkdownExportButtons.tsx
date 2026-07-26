import React from "react";
import type { RoadmapRecord } from "../types";
import { downloadMarkdown, downloadJson, copyToClipboard } from "../lib/mock/roadmaps";
import { Button } from "./ui/button";
import { FileText, FileCode, Copy } from "lucide-react";
import { toast } from "sonner";

interface MarkdownExportButtonsProps {
  record: RoadmapRecord;
}

export const MarkdownExportButtons: React.FC<MarkdownExportButtonsProps> = ({ record }) => {
  const handleCopyMarkdown = async () => {
    if (!record.markdown) return;
    const ok = await copyToClipboard(record.markdown);
    if (ok) {
      toast.success("Markdown copied to clipboard!");
    } else {
      toast.error("Failed to copy markdown.");
    }
  };

  const handleDownloadMd = () => {
    if (!record.markdown) return;
    downloadMarkdown(record.markdown, `${record.id}.md`);
    toast.success(`Downloaded ${record.id}.md`);
  };

  const handleDownloadJson = () => {
    downloadJson(record, `${record.id}.json`);
    toast.success(`Downloaded ${record.id}.json`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
      <Button
        onClick={handleCopyMarkdown}
        variant="outline"
        className="aether-btn-secondary h-9 px-3 text-xs"
      >
        <Copy className="mr-1.5 h-3.5 w-3.5 text-primary" />
        Copy MD
      </Button>

      <Button
        onClick={handleDownloadMd}
        variant="outline"
        className="aether-btn-secondary h-9 px-3 text-xs"
      >
        <FileText className="mr-1.5 h-3.5 w-3.5 text-primary" />
        Download .md
      </Button>

      <Button
        onClick={handleDownloadJson}
        variant="outline"
        className="aether-btn-secondary h-9 px-3 text-xs"
      >
        <FileCode className="mr-1.5 h-3.5 w-3.5 text-primary" />
        Download .json
      </Button>
    </div>
  );
};
