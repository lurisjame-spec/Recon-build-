import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { RECON_STAGES } from "../data/toolkitData";
import { copyText } from "../utils/commandFormat";

export type NoteCategory =
  | "Recon Note"
  | "Bypass"
  | "Payload"
  | "Finding"
  | "Custom";

export interface UserNote {
  id: string;
  title: string;
  category: NoteCategory;
  stageId: string;
  content: string;
  updatedAt: string;
}

const CATEGORIES: NoteCategory[] = [
  "Recon Note",
  "Bypass",
  "Payload",
  "Finding",
  "Custom",
];

interface NotesViewProps {
  notes: UserNote[];
  onAddNote: (note: Omit<UserNote, "id" | "updatedAt">) => void;
  onUpdateNote: (id: string, note: Omit<UserNote, "id" | "updatedAt">) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesView({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NoteCategory>("Bypass");
  const [stageId, setStageId] = useState("general");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<"All" | NoteCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stageLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    map.set("general", "General");
    map.set("pipeline", "00. Core Pipeline");
    for (const stage of RECON_STAGES) {
      map.set(stage.id, `${stage.number}. ${stage.title}`);
    }
    return map;
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (filterCategory !== "All" && n.category !== filterCategory) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        (stageLabelMap.get(n.stageId) || "").toLowerCase().includes(q)
      );
    });
  }, [notes, filterCategory, searchQuery, stageLabelMap]);

  function resetForm() {
    setTitle("");
    setCategory("Bypass");
    setStageId("general");
    setContent("");
    setEditingId(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle && !trimmedContent) return;

    const payload = {
      title: trimmedTitle || `${category} Note`,
      category,
      stageId,
      content: trimmedContent,
    };

    if (editingId) {
      onUpdateNote(editingId, payload);
    } else {
      onAddNote(payload);
    }
    resetForm();
  }

  function handleStartEdit(note: UserNote) {
    setEditingId(note.id);
    setTitle(note.title);
    setCategory(note.category);
    setStageId(note.stageId);
    setContent(note.content);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleCopyNote(note: UserNote) {
    const text = `${note.title}\n[${note.category}]\n\n${note.content}`;
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(note.id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  }

  function handleExportMarkdown() {
    const md = notes
      .map((n) => {
        const stageName = stageLabelMap.get(n.stageId) || "General";
        return `## ${n.title}\n- Category: ${n.category}\n- Stage: ${stageName}\n- Updated: ${new Date(n.updatedAt).toLocaleString()}\n\n${n.content}\n`;
      })
      .join("\n---\n\n");
    const blob = new Blob([`# Recon & Bypass Notes\n\n${md}`], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recon-bypass-notes.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Note Composer */}
      <section className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#13151A] lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Note" : "Add Recon or Bypass Note"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="note-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 403 Header Bypass, WAF Origin Check..."
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0C0E]">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    category === cat
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="note-stage"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Related Stage (optional)
            </label>
            <select
              id="note-stage"
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            >
              <option value="general">General Note</option>
              <option value="pipeline">00. Core 6-Step Pipeline</option>
              {RECON_STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.number}. {stage.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="note-content"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Note, Commands, or Payloads
            </label>
            <textarea
              id="note-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your bypass headers, custom flags, target observations, or recon reminders..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-[13px] leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={!title.trim() && !content.trim()}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E03E1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c93514] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            <span>{editingId ? "Save Changes" : "Save Note"}</span>
          </button>
        </form>
      </section>

      {/* Saved Notes List */}
      <section className="space-y-4 lg:col-span-7">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved Notes ({notes.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Stored locally on your device for offline access.
              </p>
            </div>

            {notes.length > 0 && (
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export .md</span>
              </button>
            )}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your notes..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E03E1A] focus:outline-none dark:border-slate-700 dark:bg-[#0B0C0E] dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0C0E]">
            {(["All", ...CATEGORIES] as Array<"All" | NoteCategory>).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    filterCategory === cat
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#13151A]">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {notes.length === 0
                ? "No custom notes yet"
                : "No notes match your filter"}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {notes.length === 0
                ? "Add your first bypass technique, custom command, or recon note using the form."
                : "Try clearing the search box or switching categories."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotes.map((note) => {
              const stageName = stageLabelMap.get(note.stageId) || "General";
              const dateLabel = new Date(note.updatedAt).toLocaleDateString();
              return (
                <article
                  key={note.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#13151A]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#E03E1A] dark:text-[#FF5733]">
                          {note.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{stageName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dateLabel}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {note.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyNote(note)}
                        aria-label={`Copy ${note.title}`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {copiedId === note.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(note)}
                        aria-label={`Edit ${note.title}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {note.content && (
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-[13px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-[#0B0C0E] dark:text-slate-200">
                      <code>{note.content}</code>
                    </pre>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
