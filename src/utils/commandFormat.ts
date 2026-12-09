export function formatCommand(
  command: string,
  targetDomain: string,
  targetOrg: string
): string {
  const cleanDomain = targetDomain.trim() || "target.com";
  const cleanOrg = targetOrg.trim() || "Target Inc";

  return command
    .replace(/Target Inc/g, cleanOrg)
    .replace(/target\.com/g, cleanDomain);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
