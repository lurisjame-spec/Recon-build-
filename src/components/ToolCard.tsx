import { ArrowUpRight } from "lucide-react";
import type { ReconTool } from "../data/toolkitData";
import { CommandBox } from "./CommandBox";

interface ToolCardProps {
  tool: ReconTool;
  targetDomain: string;
  targetOrg: string;
  stageLabel?: string;
}

export function ToolCard({
  tool,
  targetDomain,
  targetOrg,
  stageLabel,
}: ToolCardProps) {
  const metadataParts = [
    tool.index,
    tool.kind,
    ...(stageLabel ? [stageLabel] : []),
    ...tool.meta,
  ];

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#13151A] dark:hover:border-slate-700">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {metadataParts.map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-2 tabular-nums">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{item}</span>
            </span>
          ))}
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
        </div>
      </div>
    </article>
  );
}
