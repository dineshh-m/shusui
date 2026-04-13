"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import type { HTMLAttributes } from "react";

const toolDisplayNames: Record<string, string> = {
  getGitHubUserInfo: "Fetching GitHub profile",
  getGitHubUserRepos: "Fetching repositories",
  getUserRepo: "Fetching repository details",
  getRepoFileContent: "Reading file content",
  getPullRequests: "Fetching pull requests",
};

function getToolLabel(toolName: string): string {
  return toolDisplayNames[toolName] ?? toolName;
}

export type ToolActivityProps = HTMLAttributes<HTMLDivElement> & {
  toolName: string;
  state: string;
};

export const ToolActivity = ({
  toolName,
  state,
  className,
  ...props
}: ToolActivityProps) => {
  const label = getToolLabel(toolName);
  const isLoading =
    state === "input-streaming" ||
    state === "input-available" ||
    state === "approval-requested";
  const isError = state === "output-error";
  const isDone = state === "output-available";

  console.log("ToolActivity - toolName:", toolName, "state:", state);

  return (
    <div
      className={cn(
        "flex items-center gap-2 py-1 text-sm text-muted-foreground",
        className,
      )}
      {...props}
    >
      {isLoading && (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
      )}
      {isDone && <CheckCircle2 className="size-3.5 text-emerald-500" />}
      {isError && <CircleAlert className="size-3.5 text-destructive" />}
      <span>{label}</span>
    </div>
  );
};
