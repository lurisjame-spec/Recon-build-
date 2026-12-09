import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  PIPELINE_STEPS,
  RECON_STAGES,
  SOURCE_META,
} from "../data/toolkitData";
import { copyText, formatCommand } from "../utils/commandFormat";
import { CommandBox } from "./CommandBox";
import type { NoteCategory, UserNote } from "./NotesView";
import { ToolCard } from "./ToolCard";

interface StepByStepViewProps {
  targetDomain: string;
  targetOrg: string;
  onTargetDomainChange: (value: string) => void;
  onTargetOrgChange: (value: string) => void;
  completedSteps: string[];
  onToggleStepComplete: (stepId: string) => void;
  onResetProgress: () => void;
  notes: UserNote[];
  onAddNote: (note: Omit<UserNote, "id" | "updatedAt">) => void;
  onOpenNotes: () => void;
}

export function StepByStepView({
  targetDomain,
  targetOrg,
  onTargetDomainChange,
  onTargetOrgChange,
  completedSteps,
  onToggleStepComplete,
  onResetProgress,
  notes,
  onAddNote,
  onOpenNotes,
}: StepByStepViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedPipeline, setCopiedPipeline] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickCategory, setQuickCategory] = useState<NoteCategory>("Recon Note");
  const [quickContent, setQuickContent] = useState("");

  const allSteps = [
    {
      id: "pipeline",
      number: "00",
      title: "6-Step Core Pipeline",
      description:
        "Start here on a fresh program. Each step outputs a text file that feeds directly into the next command.",
      countText: "6 commands",
    },
    ...RECON_STAGES.map((stage) => ({
      id: stage.id,
      number: stage.number,
      title: stage.title,
      description: stage.description,
      countText: `${stage.tools.length} tools`,
    })),
  ];

  const currentStep = allSteps[activeIndex];
  const currentStage =
    activeIndex === 0 ? null : RECON_STAGES[activeIndex - 1];
  const isCompleted = completedSteps.includes(currentStep.id);

  async function handleCopyWholePipeline() {
    const fullScript = PIPELINE_STEPS.map((step) =>
      formatCommand(step.command, targetDomain, targetOrg)
    ).join("\n");
    const ok = await copyText(fullScript);
    if (ok) {
      setCopiedPipeline(true);
      setTimeout(() => setCopiedPipeline(false), 1800);
    }
  }

  function handleCompleteAndNext() {
    if (!isCompleted) {
      onToggleStepComplete(currentStep.id);
    }
    if (activeIndex < allSteps.length - 1) {
      setActiveIndex(activeIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="space-y-8">
      {/* Scope Variable Customizer + Progress Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label
              htmlFor="scope-domain"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Domain (replaces target.com in all 71 commands)
            </label>
            <input
              id="scope-domain"
              type="text"
              value={targetDomain}
              onChange={(e) => onTargetDomainChange(e.target.value)}
              placeholder="target.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="scope-org"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Organization Name (replaces Target Inc)
            </label>
            <input
              id="scope-org"
              type="text"
              value={targetOrg}
              onChange={(e) => onTargetOrgChange(e.target.value)}
              placeholder="Target Inc"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-4 lg:justify-end">
            <div className="text-sm text-slate-600 dark:text-slate-300">
              <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {completedSteps.length} of {allSteps.length}
              </span>{" "}
              steps complete
            </div>
            {completedSteps.length > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Split: Sequential Step List + Active Reading Pane */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Step Navigator Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#13151A] lg:sticky lg:top-24">
            <div className="mb-2 flex items-center justify-between px-2 py-1">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Sequential Steps
              </h2>
              <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                17 parts
              </span>
            </div>

            <nav
              aria-label="Reconnaissance steps"
              className="flex gap-1.5 overflow-x-auto pb-2 lg:max-h-[68vh] lg:flex-col lg:overflow-y-auto lg:pb-0"
            >
              {allSteps.map((step, idx) => {
                const active = idx === activeIndex;
                const done = completedSteps.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex min-h-[44px] shrink-0 items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? "bg-slate-900 text-white dark:bg-[#FF5733] dark:text-slate-950"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active
                            ? "text-slate-300 dark:text-slate-900"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {step.number}
                      </span>
                      <span className="truncate font-medium">{step.title}</span>
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? "text-emerald-300 dark:text-slate-950"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Step Content Area */}
        <div className="space-y-6 lg:col-span-8 xl:col-span-9">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#13151A]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    Step {currentStep.number} of 16
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentStep.countText}</span>
                  {isCompleted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Completed
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                  {currentStep.title}
                </h2>
                <p className="max-w-[68ch] text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {currentStep.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleStepComplete(currentStep.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
                <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
              </button>
            </div>
          </div>

          {/* Step 00: 6-Line Pipeline */}
          {activeIndex === 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#13151A]">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Full 6-Line Chain
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Run these sequentially inside your project folder{" "}
                    <code className="font-mono text-xs">
                      ~/recon/{targetDomain || "target.com"}
                    </code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyWholePipeline}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E03E1A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c93514]"
                >
                  {copiedPipeline ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied All 6 Lines</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Full Pipeline</span>
                    </>
                  )}
                </button>
              </div>

              <ol className="space-y-4">
                {PIPELINE_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]"
                  >
                    <div className="mb-3 flex items-baseline gap-3">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#E03E1A] dark:text-[#FF5733]">
                        {item.step}
                      </span>
                      <div>
                        <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <CommandBox
                      command={item.command}
                      targetDomain={targetDomain}
                      targetOrg={targetOrg}
                    />
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Stages 01–16 */}
          {currentStage && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {currentStage.tools.map((tool) => (
                <ToolCard
                  key={`${currentStage.id}-${tool.index}`}
                  tool={tool}
                  targetDomain={targetDomain}
                  targetOrg={targetOrg}
                />
              ))}
            </div>
          )}

          {/* Stage Quick Notes (Bypass / Recon Notes for this step) */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Your Notes for {currentStep.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Save bypass ideas, custom flags, or recon notes for this step.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNotes}
                className="text-xs font-semibold text-[#E03E1A] underline underline-offset-4 hover:opacity-80 dark:text-[#FF5733]"
              >
                Open All Notes ({notes.length})
              </button>
            </div>

            {notes.filter((n) => n.stageId === currentStep.id).length > 0 && (
              <div className="space-y-2.5">
                {notes
                  .filter((n) => n.stageId === currentStep.id)
                  .map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0B0C0E]"
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#E03E1A] dark:text-[#FF5733]">
                          {note.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {note.title}
                        </span>
                      </div>
                      {note.content && (
                        <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {note.content}
                        </pre>
                      )}
                    </div>
                  ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickTitle.trim() && !quickContent.trim()) return;
                onAddNote({
                  title: quickTitle.trim() || `${quickCategory} (${currentStep.title})`,
                  category: quickCategory,
                  stageId: currentStep.id,
                  content: quickContent.trim(),
                });
                setQuickTitle("");
                setQuickContent("");
              }}
              className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Note title (e.g. 403 Bypass, Custom Subfinder Flag)..."
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100 sm:col-span-8"
                />
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value as NoteCategory)}
                  aria-label="Note category"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100 sm:col-span-4"
                >
                  <option value="Recon Note">Recon Note</option>
                  <option value="Bypass">Bypass</option>
                  <option value="Payload">Payload</option>
                  <option value="Finding">Finding</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={quickContent}
                onChange={(e) => setQuickContent(e.target.value)}
                placeholder="Write bypass payload, command, or note..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!quickTitle.trim() && !quickContent.trim()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#FF5733] dark:text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Note to Step {currentStep.number}</span>
              </button>
            </form>
          </section>

          {/* Step Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#13151A]">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => {
                setActiveIndex(Math.max(0, activeIndex - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Step</span>
            </button>

            {activeIndex < allSteps.length - 1 ? (
              <button
                type="button"
                onClick={handleCompleteAndNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-[#FF5733] dark:text-slate-950 dark:hover:bg-[#ff6d4d]"
              >
                <span>
                  {isCompleted ? "Next Step" : "Complete & Continue"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Final stage reached (16 of 16)
              </span>
            )}
          </div>

          {/* Rules of the Road */}
          <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-5 dark:border-slate-800 dark:bg-[#13151A]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {SOURCE_META.rulesTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {SOURCE_META.rulesBody}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
