import { useEffect, useState } from "react";
import {
  FileText,
  ListOrdered,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { DirectoryView } from "./components/DirectoryView";
import { NotesView, type UserNote } from "./components/NotesView";
import { StepByStepView } from "./components/StepByStepView";
import { SOURCE_META } from "./data/toolkitData";

type ActiveTab = "steps" | "directory" | "notes";

const STORAGE_PROGRESS_KEY = "recon-manual-completed-steps-v1";
const STORAGE_DOMAIN_KEY = "recon-manual-target-domain-v1";
const STORAGE_ORG_KEY = "recon-manual-target-org-v1";
const STORAGE_THEME_KEY = "recon-manual-theme-v1";
const STORAGE_NOTES_KEY = "recon-manual-notes-v1";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("steps");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [targetDomain, setTargetDomain] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_DOMAIN_KEY) || "target.com";
    } catch {
      return "target.com";
    }
  });

  const [targetOrg, setTargetOrg] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ORG_KEY) || "Target Inc";
    } catch {
      return "Target Inc";
    }
  });

  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState<UserNote[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES_KEY);
      return raw ? (JSON.parse(raw) as UserNote[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOMAIN_KEY, targetDomain);
    } catch {
      // ignore
    }
  }, [targetDomain]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORG_KEY, targetOrg);
    } catch {
      // ignore
    }
  }, [targetOrg]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PROGRESS_KEY,
        JSON.stringify(completedSteps)
      );
    } catch {
      // ignore
    }
  }, [completedSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  function handleToggleStepComplete(stepId: string) {
    setCompletedSteps((prev) =>
      prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId]
    );
  }

  function handleAddNote(noteInput: Omit<UserNote, "id" | "updatedAt">) {
    const newNote: UserNote = {
      ...noteInput,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [newNote, ...prev]);
  }

  function handleUpdateNote(
    id: string,
    noteInput: Omit<UserNote, "id" | "updatedAt">
  ) {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, ...noteInput, updatedAt: new Date().toISOString() }
          : n
      )
    );
  }

  function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  function handleSwitchTab(tab: ActiveTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 dark:bg-[#0B0C0E] dark:text-slate-100 md:pb-12">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0C0E]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleSwitchTab("steps")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            Recon Manual
          </button>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            <button
              type="button"
              onClick={() => handleSwitchTab("steps")}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                activeTab === "steps"
                  ? "text-[#E03E1A] underline decoration-2 underline-offset-8 dark:text-[#FF5733]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab("directory")}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                activeTab === "directory"
                  ? "text-[#E03E1A] underline decoration-2 underline-offset-8 dark:text-[#FF5733]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              All 100 Tools
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab("notes")}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                activeTab === "notes"
                  ? "text-[#E03E1A] underline decoration-2 underline-offset-8 dark:text-[#FF5733]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              My Notes
            </button>
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => handleSwitchTab("notes")}
              className="inline-flex min-h-[40px] items-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-[#FF5733] dark:text-slate-950 dark:hover:bg-[#ff6d4d]"
            >
              Add Note
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Compact Workspace Summary & Theme Toolbar */}
        <section className="mb-8 flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Collected by {SOURCE_META.collectedBy}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Checked {SOURCE_META.checkedDate}</span>
            </p>
            <h1
              className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl"
              style={{ textWrap: "balance" }}
            >
              Bug bounty recon, step by step.
            </h1>
            <p className="max-w-[68ch] text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              All 100 tools, 16 stages, and 71 copy-paste commands organized in one clear field manual, with custom bypass and recon notes saved locally.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <dl className="grid grid-cols-4 gap-4 border-r border-slate-200 pr-6 dark:border-slate-800">
              <div>
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tools
                </dt>
                <dd className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {SOURCE_META.totalTools}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Stages
                </dt>
                <dd className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {SOURCE_META.totalStages}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Commands
                </dt>
                <dd className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {SOURCE_META.totalCommands}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  My Notes
                </dt>
                <dd className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {notes.length}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#13151A] dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Active View */}
        {activeTab === "steps" && (
          <StepByStepView
            targetDomain={targetDomain}
            targetOrg={targetOrg}
            onTargetDomainChange={setTargetDomain}
            onTargetOrgChange={setTargetOrg}
            completedSteps={completedSteps}
            onToggleStepComplete={handleToggleStepComplete}
            onResetProgress={() => setCompletedSteps([])}
            notes={notes}
            onAddNote={handleAddNote}
            onOpenNotes={() => handleSwitchTab("notes")}
          />
        )}

        {activeTab === "directory" && (
          <DirectoryView targetDomain={targetDomain} targetOrg={targetOrg} />
        )}

        {activeTab === "notes" && (
          <NotesView
            notes={notes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mx-auto mt-12 max-w-7xl border-t border-slate-200 px-4 py-8 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-slate-900 dark:text-slate-100">
            Collected by {SOURCE_META.collectedBy}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            100 recon tools · 16 stages · 71 commands · Custom notes saved locally
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Navigation (compact h-14, <=15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0C0E]/95 md:hidden"
      >
        <div className="grid h-14 grid-cols-3 items-center">
          <button
            type="button"
            onClick={() => handleSwitchTab("steps")}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeTab === "steps"
                ? "text-[#E03E1A] dark:text-[#FF5733]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Step-by-Step</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("directory")}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeTab === "directory"
                ? "text-[#E03E1A] dark:text-[#FF5733]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <Search className="h-4 w-4" />
            <span>100 Tools</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("notes")}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              activeTab === "notes"
                ? "text-[#E03E1A] dark:text-[#FF5733]"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>My Notes</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
