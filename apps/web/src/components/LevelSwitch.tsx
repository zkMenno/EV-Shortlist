"use client";
// Simple / Detailed / Nerd switch for static pages (T-175): same control and testid as Explore.
import { LEVELS, type Level } from "@/lib/state";
import type { UiTerm } from "@/lib/taxonomy";
import { setPageLevel, useLevel } from "@/lib/use-level";
import { TermInfo, type TermText } from "./Term";

export interface LevelSwitchLabels {
  group: string;
  levels: Record<Level, string>;
}

export function LevelSwitch({
  labels,
  term,
  base,
  termText,
}: {
  labels: LevelSwitchLabels;
  term?: UiTerm;
  base: string;
  termText: TermText;
}) {
  const level = useLevel();
  return (
    <span className="inline-flex items-center">
      <div role="group" aria-label={labels.group} className="inline-flex rounded-md border border-slate-400 p-0.5" data-testid="level-switch">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={level === l}
            onClick={() => setPageLevel(l)}
            className={`rounded px-3 py-1 text-sm ${level === l ? "bg-slate-900 text-white" : "text-slate-900 hover:bg-slate-100"}`}
          >
            {labels.levels[l]}
          </button>
        ))}
      </div>
      <TermInfo term={term} base={base} text={termText} />
    </span>
  );
}
