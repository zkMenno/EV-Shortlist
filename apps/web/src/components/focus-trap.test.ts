import { afterEach, describe, expect, it, vi } from "vitest";
import { focusableIn, isVisibleFocusable, trapTab } from "./focus-trap";

interface StubEl {
  id: string;
  hidden: boolean;
  closestHidden: boolean;
  rects: number;
  visibility: string;
  display: string;
  focused: boolean;
  closest: (sel: string) => unknown;
  getClientRects: () => { length: number };
  focus: () => void;
}

function makeEl(id: string, opts: Partial<Pick<StubEl, "hidden" | "closestHidden" | "rects" | "visibility" | "display">> = {}): StubEl {
  const el: StubEl = {
    id,
    hidden: opts.hidden ?? false,
    closestHidden: opts.closestHidden ?? false,
    rects: opts.rects ?? 1,
    visibility: opts.visibility ?? "visible",
    display: opts.display ?? "block",
    focused: false,
    closest: () => (el.closestHidden ? {} : null),
    getClientRects: () => ({ length: el.rects }),
    focus: () => {
      el.focused = true;
      (globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement = el;
    },
  };
  return el;
}

describe("focus-trap (T-188)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("includes position:fixed buttons (offsetParent null) and excludes hidden, inert, display:none, and visibility:hidden items", () => {
    vi.stubGlobal("window", {
      getComputedStyle: (el: StubEl) => ({ visibility: el.visibility, display: el.display }),
    });
    const fixedBtn = makeEl("fixed");
    const normalBtn = makeEl("normal");
    const invisibleBtn = makeEl("invisible", { visibility: "hidden" });
    const displayNoneBtn = makeEl("none", { rects: 0, display: "none" });
    const hiddenBtn = makeEl("hidden", { hidden: true });
    const inertChild = makeEl("inert", { closestHidden: true });

    expect(isVisibleFocusable(fixedBtn as unknown as HTMLElement)).toBe(true);
    expect(isVisibleFocusable(invisibleBtn as unknown as HTMLElement)).toBe(false);
    expect(isVisibleFocusable(displayNoneBtn as unknown as HTMLElement)).toBe(false);
    expect(isVisibleFocusable(hiddenBtn as unknown as HTMLElement)).toBe(false);
    expect(isVisibleFocusable(inertChild as unknown as HTMLElement)).toBe(false);

    const all = [fixedBtn, normalBtn, invisibleBtn, displayNoneBtn, hiddenBtn, inertChild];
    const root = {
      querySelectorAll: () => all,
      contains: (node: unknown) => all.includes(node as StubEl),
    } as unknown as HTMLElement;

    expect(focusableIn(root)).toEqual([fixedBtn, normalBtn]);

    // Tab wraps from last to first; Shift+Tab wraps from first to last.
    vi.stubGlobal("document", { activeElement: normalBtn });
    let prevented = false;
    trapTab({ key: "Tab", shiftKey: false, preventDefault: () => (prevented = true) } as unknown as KeyboardEvent, root);
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(fixedBtn);

    prevented = false;
    trapTab({ key: "Tab", shiftKey: true, preventDefault: () => (prevented = true) } as unknown as KeyboardEvent, root);
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(normalBtn);
  });
});
