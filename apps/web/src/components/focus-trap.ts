// Shared focus-trap helpers for modal sheets and drawers (Explore.tsx, SourcesDrawer.tsx).
// Uses layout rects + computed visibility instead of `offsetParent !== null`, which returns null for
// `position: fixed` elements and non-null for `visibility: hidden` elements (T-188).

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function isVisibleFocusable(el: HTMLElement): boolean {
  if (el.hidden || el.closest("[hidden], [inert]")) return false;
  if (el.getClientRects().length === 0) return false;
  const style = window.getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none";
}

export function focusableIn(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isVisibleFocusable);
}

/** Keeps Tab / Shift+Tab cycling within `root`. */
export function trapTab(e: KeyboardEvent, root: HTMLElement): void {
  if (e.key !== "Tab") return;
  const items = focusableIn(root);
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const inside = root.contains(document.activeElement);
  if (e.shiftKey && (document.activeElement === first || !inside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
    e.preventDefault();
    first.focus();
  }
}
