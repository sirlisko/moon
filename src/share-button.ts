import { track } from "./analytics.js";
import { icon, type IconName } from "./icons.js";
import type { Locale } from "./locales/index.js";

const STATUS_MS = 2200;

// The async Clipboard API is unavailable over plain http and can be
// blocked by permissions policy — hence the legacy fallback.
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch { /* fall through */ }
  try {
    const scratch = document.createElement("textarea");
    scratch.value = text;
    scratch.setAttribute("readonly", "");
    scratch.style.position = "fixed";
    scratch.style.opacity = "0";
    document.body.appendChild(scratch);
    scratch.select();
    const copied = document.execCommand("copy");
    scratch.remove();
    return copied;
  } catch {
    return false;
  }
}

// Phones only: there the system sheet leads to the apps people share with,
// while on a desktop it's a detour from just copying the link.
function hasShareSheet(): boolean {
  return typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
}

// False when the sheet couldn't open at all; closing it without sharing is an
// answer, not a failure.
async function openShareSheet(): Promise<boolean> {
  try {
    await navigator.share({ title: document.title, url: window.location.href });
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError";
  }
}

export function createShareButton({ ui }: Locale, announce?: (text: string) => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.id = "share-button";
  button.className = "icon-button";

  function setState(name: IconName, label: string) {
    button.innerHTML = icon(name);
    button.title = label;
    button.setAttribute("aria-label", label);
  }

  const useSheet = hasShareSheet();
  const setIdle = () => (useSheet ? setState("share", ui.share) : setState("link", ui.copyLink));
  setIdle();

  let resetTimer: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", async () => {
    track("share", { via: useSheet ? "sheet" : "copy" });
    if (useSheet && (await openShareSheet())) return;
    const copied = await copyText(window.location.href);
    const status = copied ? ui.linkCopied : ui.copyFailed;
    setState(copied ? "check" : "close", status);
    announce?.(status);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(setIdle, STATUS_MS);
  });
  return button;
}
