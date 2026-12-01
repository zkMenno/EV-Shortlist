"""T-139 (A-36 B2, A-37 M2): every cited fact names its own source in the release.

Hand-entered (`manual`) and maker-document (`maker-docs`) facts each cite their own document
(name + URL), but the release `sources` list keeps one entry per source id, so release 4 showed
"Manual entries …: Volkswagen Ireland, ID. heat pump page" under 390 values from Tesla, Kia,
Hyundai … and "Tesla Support United Kingdom" under 281 maker-docs values.

Fix: at release time each distinct citation of a cited source gets its own source id,
`<base>-cite-<8 hex>` (sha1 of base, URL and name), with the fact's own name and URL. Row
provenance lists those ids instead of the bare base id, so the site's popover (which looks
names up by source id) shows the right document. The base entry stays in `sources` with the
registry's generic name (T-181: used_prices.json `list_source_ids` name the citation id too).

Fact ids, facts.parquet and the merge keep the base id. `Registry.canonical` maps a citation
id back to its base, so every licence gate (release, QA, open data) decides on the base entry.
"""

from __future__ import annotations

import hashlib
import re
from typing import Any

CITE_INFIX = "-cite-"
# Sources whose facts each cite their own document (= merge.CITED_SOURCES).
CITED_BASES = frozenset({"manual", "maker-docs"})
_CITE_RE = re.compile(r"^(?P<base>[a-z0-9]+(?:-[a-z0-9]+)*?)-cite-[0-9a-f]{8}$")


def citation_id(base: str, url: str | None, name: str | None) -> str:
    h = hashlib.sha1(f"{base}\n{url or ''}\n{name or ''}".encode()).hexdigest()[:8]
    return f"{base}{CITE_INFIX}{h}"


def base_source_id(source_id: str) -> str:
    """The source id a citation id stands for (itself for any other id)."""
    m = _CITE_RE.match(source_id)
    return m.group("base") if m else source_id


def split_citations(
    rows: list[dict[str, Any]],
    facts: list[dict[str, Any]],
    sources: dict[str, dict[str, Any]],
    cited: frozenset[str],
    generic: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    """Rewrite row provenance and `sources` in place. `facts`: fact dicts (id, source);
    `cited`: base ids that cite per fact; `generic`: base id -> registry source object.
    Returns counts for the run log."""
    cite_of: dict[str, str] = {}
    for f in facts:
        src = f.get("source") or {}
        base = str(src.get("id"))
        if base not in cited:
            continue
        cid = citation_id(base, src.get("url"), src.get("name"))
        cite_of[str(f["id"])] = cid
        entry = {k: v for k, v in src.items() if k in ("name", "url", "licence", "attribution")}
        sources.setdefault(cid, {"id": cid, **entry})
    rewritten = 0
    for row in rows:
        for p in (row.get("provenance") or {}).values():
            sids = p.get("source_ids") or []
            if not any(s in cited for s in sids):
                continue
            fids = p.get("fact_ids") or []
            out: list[str] = []
            for s in sids:
                if s in cited:
                    mine = [
                        cite_of[f] for f in fids if f in cite_of and base_source_id(cite_of[f]) == s
                    ]
                    out.extend(mine or [s])
                else:
                    out.append(s)
            new = list(dict.fromkeys(out))
            if new != sids:
                p["source_ids"] = new
                rewritten += 1
    for base in cited:
        if base in sources and base in generic:
            sources[base] = {
                **generic[base],
                "licence": sources[base].get("licence") or generic[base]["licence"],
            }
    used = {c for c in cite_of.values()}
    return {"citations": len(used), "provenance_entries_rewritten": rewritten}
