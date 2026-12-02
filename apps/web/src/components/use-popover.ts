"use client";
// Shared hover / focus / tap popover behaviour (Num, Term ⓘ, chemistry ⓘ). No library.
// Fixed positioning so table scroll containers never clip it; closes on scroll, Escape,
// blur and outside tap.
import { useCallback, useEffect, useId, useRef, useState } from "react";

export function usePopover() {
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  // Suppress re-opening when Escape from inside the popover returns focus to the trigger button.
  const suppressFocusOpen = useRef(false);
  // T-183 (Menno): hover-open tips closed the moment the mouse left the ⓘ, so "Learn more" could only be
  // reached by clicking. Leaving starts a short grace period; entering the tip (or the ⓘ again) cancels it.
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelLeave = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
  };
  const closeNow = () => {
    cancelLeave();
    pinned.current = false;
    setOpen(false);
  };
  const leaveSoon = () => {
    if (pinned.current) return;
    cancelLeave();
    leaveTimer.current = setTimeout(() => {
      leaveTimer.current = null;
      if (!pinned.current) setOpen(false);
    }, 250);
  };
  useEffect(() => cancelLeave, []);

  const place = useCallback(() => {
    const b = btn.current;
    const p = pop.current;
    if (!b || !p) return;
    const r = b.getBoundingClientRect();
    const w = Math.min(304, window.innerWidth - 16);
    p.style.width = `${w}px`;
    p.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - w - 8))}px`;
    const below = r.bottom + 6;
    p.style.top = `${below + p.offsetHeight > window.innerHeight ? Math.max(8, r.top - p.offsetHeight - 6) : below}px`;
  }, []);

  useEffect(() => {
    if (!open) return;
    place();
    const close = () => {
      cancelLeave();
      pinned.current = false;
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!btn.current?.contains(e.target as Node) && !pop.current?.contains(e.target as Node)) close();
    };
    // Capture-phase Escape: dismisses hover-open or focus-inside tips (WCAG 1.4.13) and marks the
    // event handled so an enclosing sheet/dialog stays open until the next Escape (review #235).
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      const focusInside = pop.current?.contains(document.activeElement) ?? false;
      close();
      if (focusInside) {
        suppressFocusOpen.current = true;
        btn.current?.focus();
      }
    };
    let scrollBound = false;
    const raf = requestAnimationFrame(() => {
      place();
      window.addEventListener("scroll", close, { capture: true, passive: true });
      scrollBound = true;
    });
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      if (scrollBound) window.removeEventListener("scroll", close, { capture: true });
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, place]);

  const onBlur = (e: React.FocusEvent) => {
    // Keep it open while focus moves between the trigger and the popover (e.g. its "Learn more" link).
    const next = e.relatedTarget as Node | null;
    if (next && (pop.current?.contains(next) || btn.current?.contains(next))) return;
    closeNow();
  };

  const buttonProps = {
    ref: btn,
    type: "button" as const,
    "aria-describedby": id,
    "aria-expanded": open,
    onMouseEnter: () => {
      cancelLeave();
      setOpen(true);
    },
    onMouseLeave: leaveSoon,
    onFocus: () => {
      if (suppressFocusOpen.current) {
        suppressFocusOpen.current = false;
        return;
      }
      setOpen(true);
    },
    onBlur,
    onClick: () => {
      cancelLeave();
      pinned.current = !pinned.current || !open;
      setOpen(pinned.current);
    },
  };
  const popoverProps = {
    ref: pop,
    id,
    role: "tooltip" as const,
    hidden: !open,
    onMouseEnter: cancelLeave,
    onMouseLeave: leaveSoon,
    onBlur,
    className:
      "fixed z-50 rounded-md border border-slate-300 bg-white p-3 text-left text-sm font-normal normal-case text-slate-900 shadow-lg",
  };
  return { open, buttonProps, popoverProps };
}
