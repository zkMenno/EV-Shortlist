"""T-173 (A-37 rule 2): used price coverage of the most popular generations, per country.

A generation counts as priced in a country when at least one of its variants has a band
(`used_prices.json` `variants[].bands[cc]`) or the generation has its own sample band
(`generation_bands`). "Most popular" = the release's `generations[].popularity.rank`.

Thresholds live in `qa_price_coverage.yaml` next to this file (a gate file, G-06): without it
the check reports only. With it, a country under `min_share` fails the release (blocking),
because staging and production serve whatever release QA lets through (A-37 M3, M4).

Also reported (A-36 S6, no target): per country, how many of the priced top generations rest
on counted listings (basis `band`) and how many on estimates only.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

from ev_pipeline.qa.checks import Check

CONFIG_FILE = Path(__file__).with_name("qa_price_coverage.yaml")
DEFAULT_TOP_N = 30
DEFAULT_MIN_SHARE = 0.80


def load_config(path: Path = CONFIG_FILE) -> dict[str, Any] | None:
    if not path.exists():
        return None
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def top_generations(catalogue: dict[str, Any], n: int) -> list[str]:
    ranked = [
        (int(g["popularity"]["rank"]), str(g["id"]))
        for g in catalogue.get("generations", [])
        if isinstance((g.get("popularity") or {}).get("rank"), int)
    ]
    return [gid for _, gid in sorted(ranked)[:n]]


def priced_by_country(used: dict[str, Any]) -> dict[str, dict[str, set[str]]]:
    """country -> {"any": generation ids with a band, "band": those with a counted band}."""
    out: dict[str, dict[str, set[str]]] = {}

    def put(cc: str, gid: str, counted: bool) -> None:
        d = out.setdefault(cc, {"any": set(), "band": set()})
        d["any"].add(gid)
        if counted:
            d["band"].add(gid)

    for v in used.get("variants", []):
        gid = str(v.get("generation_id"))
        for cc, rows in (v.get("bands") or {}).items():
            for r in rows or []:
                put(cc, gid, r.get("basis") == "band")
    for b in used.get("generation_bands", []):
        put(str(b.get("country")), str(b.get("generation_id")), True)
    return out


def check_price_coverage(
    catalogue: dict[str, Any],
    used: dict[str, Any] | None,
    countries: list[str],
    config: dict[str, Any] | None = None,
) -> Check:
    cfg = config or {}
    blocking = config is not None and bool(cfg.get("blocking", True))
    top_n = int(cfg.get("top_n", DEFAULT_TOP_N))
    min_share = float(cfg.get("min_share", DEFAULT_MIN_SHARE))
    countries = [str(c) for c in cfg.get("countries", countries)]
    title = f"Used price coverage of the top {top_n} generations (T-173)"
    top = top_generations(catalogue, top_n)
    if not top:
        return Check("price_coverage", title, blocking, "skipped", "no popularity ranks")
    priced = priced_by_country(used or {})
    per: dict[str, Any] = {}
    short: list[str] = []
    for cc in countries:
        got = priced.get(cc, {"any": set(), "band": set()})
        hit = [g for g in top if g in got["any"]]
        share = len(hit) / len(top)
        counted = sum(1 for g in hit if g in got["band"])
        per[cc] = {
            "priced": len(hit),
            "of": len(top),
            "share": round(share, 3),
            "counted_band": counted,
            "estimate_only": len(hit) - counted,
            "missing": [g for g in top if g not in got["any"]],
        }
        if share + 1e-9 < min_share:
            short.append(f"{cc} {len(hit)}/{len(top)}")
    line = ", ".join(f"{cc} {per[cc]['priced']}/{len(top)}" for cc in countries)
    if short:
        status = "fail" if blocking else "flag"
        summary = f"under {min_share:.0%}: {', '.join(short)} ({line})"
    else:
        status = "pass" if blocking else "info"
        summary = f"all countries at or above {min_share:.0%} ({line})"
    if not blocking:
        summary += "; report only (no qa_price_coverage.yaml)"
    return Check(
        "price_coverage",
        title,
        blocking,
        status,
        summary,
        {"top_n": top_n, "min_share": min_share, "countries": per},
    )
