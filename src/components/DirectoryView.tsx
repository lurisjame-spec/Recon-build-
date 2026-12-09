import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, Search, X } from "lucide-react";
import {
  RECON_STAGES,
  type ReconTool,
  type ToolKind,
} from "../data/toolkitData";
import { getToolKey, ToolCard } from "./ToolCard";

interface DirectoryViewProps {
  targetDomain: string;
  targetOrg: string;
  pinnedTools: string[];
  onTogglePin: (toolKey: string) => void;
}

const TOOL_KINDS: Array<"All" | ToolKind> = [
  "All",
  "CLI",
  "Web",
  "Dataset",
  "Burp ext",
  "App",
  "Framework",
  "Wordlist",
  "Platform",
  "Learn",
];

export function DirectoryView({
  targetDomain,
  targetOrg,
  pinnedTools,
  onTogglePin,
}: DirectoryViewProps) {
  const [query, setQuery] = useState("");
  const [selectedKind, setSelectedKind] = useState<"All" | ToolKind>("All");
  const [selectedStageId, setSelectedStageId] = useState<string>("all");
  const [onlyWithCommands, setOnlyWithCommands] = useState(false);
  const [onlyPinned, setOnlyPinned] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const flatEntries = useMemo(() => {
    const items: Array<{
      tool: ReconTool;
      stageId: string;
      stageTitle: string;
      stageNumber: string;
    }> = [];
    for (const stage of RECON_STAGES) {
      for (const tool of stage.tools) {
        items.push({
          tool,
          stageId: stage.id,
          stageTitle: stage.title,
          stageNumber: stage.number,
        });
      }
    }
    return items;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return flatEntries.filter(({ tool, stageId, stageTitle }) => {
      if (selectedKind !== "All" && tool.kind !== selectedKind) return false;
      if (selectedStageId !== "all" && stageId !== selectedStageId) return false;
      if (onlyWithCommands && !tool.command) return false;
      if (onlyPinned && !pinnedTools.includes(getToolKey(tool))) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        (tool.command && tool.command.toLowerCase().includes(q)) ||
        tool.sourceLabel.toLowerCase().includes(q) ||
        stageTitle.toLowerCase().includes(q)
      );
    });
  }, [
    flatEntries,
    query,
    selectedKind,
    selectedStageId,
    onlyWithCommands,
    onlyPinned,
    pinnedTools,
  ]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, commands, secrets... (press /)"
              aria-label="Search all 100 tools"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStageId}
              onChange={(e) => setSelectedStageId(e.target.value)}
              aria-label="Filter by stage"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            >
              <option value="all">All 16 Stages (100 tools)</option>
              {RECON_STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.number}. {stage.title} ({stage.tools.length})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-4">
            <button
              type="button"
              onClick={() => setOnlyWithCommands((prev) => !prev)}
              className={`h-11 flex-1 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyWithCommands
                  ? "border-slate-900 bg-slate-900 text-white dark:border-[#FF5733] dark:bg-[#FF5733] dark:text-slate-950"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-300"
              }`}
            >
              {onlyWithCommands ? "71 Commands ✓" : "Commands Only"}
            </button>

            <button
              type="button"
              onClick={() => setOnlyPinned((prev) => !prev)}
              className={`inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyPinned
                  ? "border-[#E03E1A] bg-[#E03E1A] text-white dark:border-[#FF5733] dark:bg-[#FF5733] dark:text-slate-950"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-300"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Pinned ({pinnedTools.length})</span>
            </button>
          </div>
        </div>

        {/* Kind Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0C0E]">
            {TOOL_KINDS.map((kind) => {
              const active = selectedKind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setSelectedKind(kind)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {kind}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            Showing {filtered.length} of 100 tools
          </p>
        </div>
      </section>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#13151A]">
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            {onlyPinned && pinnedTools.length === 0
              ? "No pinned tools yet"
              : `No tools matched "${query}"`}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {onlyPinned && pinnedTools.length === 0
              ? "Tap the bookmark icon on any tool card to build your go-to stack."
              : 'Try searching "dns", "secrets", "takeover", or reset your filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedKind("All");
              setSelectedStageId("all");
              setOnlyWithCommands(false);
              setOnlyPinned(false);
            }}
            className="mt-4 inline-flex min-h-[42px] items-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map(({ tool, stageId, stageTitle, stageNumber }) => (
            <ToolCard
              key={`${stageId}-${tool.index}`}
              tool={tool}
              targetDomain={targetDomain}
              targetOrg={targetOrg}
              stageLabel={`${stageNumber}. ${stageTitle}`}
              isPinned={pinnedTools.includes(getToolKey(tool))}
              onTogglePin={onTogglePin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
