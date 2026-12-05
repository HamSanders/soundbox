/**
 * The two things on a docs page that need a click handler: the Copy button on
 * a code block and the tabs over a group of code blocks. The page's HTML is a
 * string built at compile time (`plugins/markdown.ts`), so these are wired by
 * one delegated listener on the article rather than by components.
 *
 * A chosen tab label ("Windows", "Cursor") is applied to every tab group on
 * the page that has it, and remembered, so a reader on Windows picks Windows
 * once.
 */

import { useEffect, type RefObject } from "react";

import { track } from "../lib/analytics";

const STORAGE_KEY = "mirli.docs.tab";

function rememberTab(label: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, label);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
}

function rememberedTab(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Show the tab labelled `label` in every group under `root` that has one. */
function selectTab(root: HTMLElement, label: string): void {
  for (const group of root.querySelectorAll<HTMLElement>("[data-doc-tabs]")) {
    const tabs = [...group.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    if (!tabs.some((tab) => tab.dataset.docTab === label)) continue;
    for (const tab of tabs) {
      const on = tab.dataset.docTab === label;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      const panel = group.querySelector<HTMLElement>(`#${tab.getAttribute("aria-controls")}`);
      if (panel) panel.hidden = !on;
    }
  }
}

async function copyCode(button: HTMLButtonElement): Promise<void> {
  const code = button.closest(".doc-code")?.querySelector("pre")?.textContent ?? "";
  // Counted on the click: the reader meant to copy even if the clipboard refuses.
  track("copy_code", { snippet: code.trim().split("\n")[0]?.slice(0, 80) });
  try {
    await navigator.clipboard.writeText(code.replace(/\n$/, ""));
    button.textContent = "Copied";
    button.dataset.copied = "";
  } catch {
    button.textContent = "Press Ctrl+C";
    const range = document.createRange();
    const pre = button.closest(".doc-code")?.querySelector("pre");
    if (pre) {
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }
  window.setTimeout(() => {
    button.textContent = "Copy";
    delete button.dataset.copied;
  }, 1600);
}

export function useDocInteractions(ref: RefObject<HTMLElement | null>, html: string): void {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const saved = rememberedTab();
    if (saved) selectTab(root, saved);

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const copy = target.closest<HTMLButtonElement>("[data-doc-copy]");
      if (copy) {
        void copyCode(copy);
        return;
      }
      const tab = target.closest<HTMLButtonElement>("[data-doc-tab]");
      if (tab?.dataset.docTab) {
        selectTab(root, tab.dataset.docTab);
        rememberTab(tab.dataset.docTab);
      }
    };

    // Arrow keys move along a tab list, as the ARIA tabs pattern expects.
    const onKey = (event: KeyboardEvent) => {
      const tab = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-doc-tab]");
      if (!tab || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
      const tabs = [...(tab.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])];
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
      if (!next?.dataset.docTab) return;
      event.preventDefault();
      selectTab(root, next.dataset.docTab);
      rememberTab(next.dataset.docTab);
      next.focus();
    };

    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("keydown", onKey);
    };
  }, [ref, html]);
}
