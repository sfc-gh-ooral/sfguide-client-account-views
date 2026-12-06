"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** While `open`: Escape calls `close`, focus moves into the topmost dialog, Tab/Shift+Tab wrap inside it, and focus returns to the opener on close. */
export function useDialogKeys(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const topDialog = () => {
      const all = document.querySelectorAll<HTMLElement>('[role="dialog"]');
      return all[all.length - 1] ?? null;
    };
    const items = (d: HTMLElement) => Array.from(d.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden");
    const raf = requestAnimationFrame(() => {
      const d = topDialog();
      if (d) (items(d)[0] ?? d).focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { closeRef.current(); return; }
      if (e.key !== "Tab") return;
      const d = topDialog();
      if (!d) return;
      const list = items(d);
      if (list.length === 0) { e.preventDefault(); d.focus(); return; }
      const first = list[0];
      const last = list[list.length - 1];
      const a = document.activeElement;
      if (!d.contains(a) || a === d) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [open]);
}
