import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText, formatCommand } from "../utils/commandFormat";

interface CommandBoxProps {
  command: string;
  targetDomain: string;
  targetOrg: string;
  label?: string;
}

export function CommandBox({
  command,
  targetDomain,
  targetOrg,
  label,
}: CommandBoxProps) {
  const [copied, setCopied] = useState(false);
  const formatted = formatCommand(command, targetDomain, targetOrg);

  async function handleCopy() {
    const ok = await copyText(formatted);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-[#0D0F12]">
      {label && (
        <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>{label}</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
          {formatted}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[38px] min-w-[76px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E03E1A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          aria-label={`Copy command: ${formatted}`}
        >
          {copied ? (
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
      </div>
    </div>
  );
}
