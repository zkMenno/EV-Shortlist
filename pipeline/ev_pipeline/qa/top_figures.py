"""T-178 (A-37 S5, Decision 092): how many variants of the most popular generations still miss
the figures the hero ranks on.

Report only (status `info`, never blocks): per field, the variants of the `top_n` most popular
generations (release `generations[].popularity.rank`, the same list as the T-173 price
coverage check) with no value. Fields: `real_range_km` and `dc_km_per_20min` (the two the
task names) plus `boot_l` (a must-have of the road-tripper and kerbside profiles since
Decision 092 counts an unknown must-have as not met).
"""

from __future__ import annotations

from typing import Any

from ev_pipeline.qa.checks import Check
from ev_pipeline.qa.price_coverage import DEFAULT_TOP_N, top_generations

FIELDS: tuple[str, ...] = ("real_range_km", "dc_km_per_20min", "boot_l")


def check_top_figures(catalogue: dict[str, Any], top_n: int = DEFAULT_TOP_N) -> Check:
    title = f"Top {top_n} generations: variants missing hero figures (T-178)"
    top = top_generations(catalogue, top_n)
    if not top:
        return Check("top_figures", title, False, "skipped", "no popularity ranks")
    rank = {gid: i for i, gid in enumerate(top)}
    rows = sorted(
        (r for r in catalogue.get("rows", []) if r.get("generation_id") in rank),
        key=lambda r: (rank[str(r["generation_id"])], str(r.get("variant_id"))),
    )
    per: dict[str, Any] = {}
    for f in FIELDS:
        missing = [str(r.get("variant_id")) for r in rows if r.get(f) is None]
        per[f] = {"missing": len(missing), "of": len(rows), "variants": missing}
    summary = ", ".join(f"{f} {per[f]['missing']}/{len(rows)} missing" for f in FIELDS)
    return Check(
        "top_figures",
        title,
        False,
        "info",
        summary + "; report only",
        {"top_n": top_n, "variants": len(rows), "fields": per},
    )
