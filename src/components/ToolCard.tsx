import { ArrowUpRight, Bookmark } from "lucide-react";
import type { ReconTool } from "../data/toolkitData";
import { CommandBox } from "./CommandBox";

interface ToolCardProps {
  tool: ReconTool;
  targetDomain: string;
  targetOrg: string;
  stageLabel?: string;
  isPinned?: boolean;
  onTogglePin?: (toolKey: string) => void;
}

export function getToolKey(tool: ReconTool): string {
  return `${tool.index}-${tool.name}`;
}

export function ToolCard({
  tool,
  targetDomain,
  targetOrg,
  stageLabel,
  isPinned = false,
  onTogglePin,
}: ToolCardProps) {
  const metadataParts = [
    tool.index,
    tool.kind,
    ...(stageLabel ? [stageLabel] : []),
    ...tool.meta,
  ];
  const toolKey = getToolKey(tool);

  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 transition-colors dark:bg-[#13151A] ${
        isPinned
          ? "border-[#E03E1A]/50 dark:border-[#FF5733]/50"
          : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {metadataParts.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-2 tabular-nums"
              >
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>

          {onTogglePin && (
            <button
              type="button"
              onClick={() => onTogglePin(toolKey)}
              aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
              aria-pressed={isPinned}
              className={`inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border transition-colors ${
                isPinned
                  ? "border-[#E03E1A]/30 bg-[#E03E1A]/10 text-[#E03E1A] dark:border-[#FF5733]/40 dark:bg-[#FF5733]/15 dark:text-[#FF5733]"
                  : "border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isPinned ? "fill-current" : ""}`}
              />
            </button>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E03E1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E03E1A] dark:hover:text-[#FF5733]"
            >
              <span>{tool.name}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60" />
            </a>
          </h3>
          <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            {tool.description}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {tool.command && (
          <CommandBox
            command={tool.command}
            targetDomain={targetDomain}
            targetOrg={targetOrg}
          />
        )}

        <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-slate-400">
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-[#E03E1A] hover:decoration-[#E03E1A] dark:text-slate-300 dark:decoration-slate-700 dark:hover:text-[#FF5733]"
          >
            <span>{tool.sourceLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {isPinned && (
            <span className="font-medium text-[#E03E1A] dark:text-[#FF5733]">
              Pinned
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
