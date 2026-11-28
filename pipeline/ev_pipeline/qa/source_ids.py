"""T-139 (A-36 rule 2, A-37 M2 + S8): source-id integrity, blocking.

1. `catalogue.sources` has each id once.
2. Every cited fact (`manual`, `maker-docs`) has its own citation entry in `sources`
   (`<base>-cite-<hash>`) whose name and URL are the fact's own: one source id = one citation.
3. No row provenance lists a bare cited base id while its fact ids point at that base's facts
   (the release-4 bug: 390 values under one "Volkswagen Ireland" name).

`attribution_gaps` (open data): every source id cited in `open/variants.csv` has a row in
`open/ATTRIBUTION.md`. A-37 S8 counted "manual" in 2 353 CSV cells; those were `seed-manual`
(which has its row); `manual` and `maker-docs` never enter the CC BY bundle (Decision 068).
"""

from __future__ import annotations

import csv
import re
from collections import Counter
from pathlib import Path
from typing import Any

from ev_pipeline.qa.checks import MAX_LISTED, Check
from ev_pipeline.release.citations import base_source_id, citation_id


def check_source_ids(
    catalogue: dict[str, Any], facts: list[dict[str, Any]], cited: frozenset[str]
) -> Check:
    errors: list[str] = []
    sources = catalogue.get("sources", [])
    dup = [sid for sid, n in Counter(str(s.get("id")) for s in sources).items() if n > 1]
    errors += [f"source id {sid} listed more than once" for sid in dup]
    by_id = {str(s.get("id")): s for s in sources}
    base_of_fact: dict[str, str] = {}
    citations = 0
    for f in facts:
        src = f.get("source") or {}
        base = str(src.get("id"))
        if base not in cited:
            continue
        base_of_fact[str(f.get("id"))] = base
        cid = citation_id(base, src.get("url"), src.get("name"))
        entry = by_id.get(cid)
        if entry is None:
            errors.append(f"fact {f.get('id')}: no citation entry {cid} in release sources")
            continue
        citations += 1
        if entry.get("name") != src.get("name") or entry.get("url") != src.get("url"):
            errors.append(
                f"fact {f.get('id')}: {cid} names {entry.get('name')!r},"
                f" fact says {src.get('name')!r}"
            )
    for row in catalogue.get("rows", []):
        for key, p in (row.get("provenance") or {}).items():
            bare = [s for s in p.get("source_ids") or [] if s in cited]
            if not bare:
                continue
            mine = [fid for fid in p.get("fact_ids") or [] if base_of_fact.get(fid) in bare]
            if mine:
                errors.append(
                    f"{row.get('variant_id')}: {key} cites {','.join(bare)} for"
                    f" {len(mine)} fact(s) with their own citations"
                )
    for sid in by_id:
        if "-cite-" in sid and base_source_id(sid) not in cited:
            errors.append(f"source id {sid}: citation id of an unknown base")
    ok = not errors
    return Check(
        "source_ids",
        "One source id = one name and URL (T-139)",
        True,
        "pass" if ok else "fail",
        f"{len(by_id)} sources, {citations} cited facts each on their own citation"
        if ok
        else f"{len(errors)} problem(s): {errors[0]}",
        {"errors": errors[:MAX_LISTED], "error_count": len(errors)},
    )


_TICKED = re.compile(r"\(`([a-z0-9-]+)`\)")


def attribution_gaps(open_dir: Path) -> list[str]:
    """Source ids used in open/variants.csv without a row in open/ATTRIBUTION.md."""
    csv_path, attr_path = open_dir / "variants.csv", open_dir / "ATTRIBUTION.md"
    if not csv_path.exists():
        return []
    used: set[str] = set()
    with csv_path.open(encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            for col, v in row.items():
                if col.endswith("_sources") and v:
                    used.update(s for s in v.split(";") if s)
    listed = (
        set(_TICKED.findall(attr_path.read_text(encoding="utf-8"))) if attr_path.exists() else set()
    )
    return sorted(used - listed)
