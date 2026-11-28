"""T-139: cited facts keep their own source in the release. Fixtures only, no network."""

from __future__ import annotations

import copy
from pathlib import Path
from typing import Any

from ev_pipeline.merge.merge import CITED_SOURCES
from ev_pipeline.qa.source_ids import attribution_gaps, check_source_ids
from ev_pipeline.release.citations import CITED_BASES, base_source_id, citation_id, split_citations
from ev_pipeline.release.gate import parse_registry

CITED = frozenset({"manual", "maker-docs"})
LIC = "facts cited, no licence"
VW = {"id": "manual", "name": "Manual: Volkswagen Ireland, ID. heat pump page",
      "url": "https://volkswagen.ie/hp", "licence": LIC}  # fmt: skip
TESLA = {"id": "manual", "name": "Manual: Tesla NL price list", "url": "https://www.tesla.com/nl",
         "licence": LIC}  # fmt: skip
GENERIC = {"manual": {"id": "manual", "name": "Manual entries (hand-entered, cited by URL)",
                      "licence": LIC}}  # fmt: skip


def facts() -> list[dict[str, Any]]:
    return [
        {"id": "manual:hp:vw-id3:heat_pump", "source": VW},
        {"id": "manual:p:tesla-m3:price_new", "source": TESLA},
        {"id": "rdw:x:tesla-m3:wltp_range_km", "source": {"id": "rdw", "name": "RDW",
         "url": "https://opendata.rdw.nl/d/x", "licence": "CC0-1.0"}},
    ]  # fmt: skip


def rows() -> list[dict[str, Any]]:
    return [
        {"variant_id": "vw-id3", "provenance": {"heat_pump": {"source_ids": ["manual"],
         "confidence": "high", "fact_ids": ["manual:hp:vw-id3:heat_pump"]}}},
        {"variant_id": "tesla-m3", "provenance": {
            "price_new.NL": {"source_ids": ["manual"], "confidence": "medium",
                             "fact_ids": ["manual:p:tesla-m3:price_new"]},
            "wltp_range_km": {"source_ids": ["rdw"], "confidence": "medium",
                              "fact_ids": ["rdw:x:tesla-m3:wltp_range_km"]}}},
    ]  # fmt: skip


def built() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]], dict[str, Any]]:
    rs = rows()
    sources = {"manual": dict(VW), "rdw": facts()[2]["source"]}  # first-seen, as release 4
    log = split_citations(rs, facts(), sources, CITED, GENERIC)
    return rs, sources, log


def test_two_manual_facts_on_two_cars_name_their_own_documents() -> None:
    rs, sources, log = built()
    vw = rs[0]["provenance"]["heat_pump"]["source_ids"]
    tesla = rs[1]["provenance"]["price_new.NL"]["source_ids"]
    assert vw != tesla and len(vw) == len(tesla) == 1
    assert sources[vw[0]]["name"] == VW["name"] and sources[vw[0]]["url"] == VW["url"]
    assert sources[tesla[0]]["name"] == TESLA["name"]
    assert rs[1]["provenance"]["wltp_range_km"]["source_ids"] == ["rdw"]  # untouched
    # The base entry no longer carries the first fact's document name.
    assert sources["manual"]["name"] == "Manual entries (hand-entered, cited by URL)"
    assert log == {"citations": 2, "provenance_entries_rewritten": 2}


def test_citation_ids_are_stable_valid_ids_and_resolve_to_their_base() -> None:
    cid = citation_id("maker-docs", "https://www.tesla.com/x", "Tesla")
    assert cid == citation_id("maker-docs", "https://www.tesla.com/x", "Tesla")
    assert cid.startswith("maker-docs-cite-") and len(cid) == len("maker-docs-cite-") + 8
    assert base_source_id(cid) == "maker-docs"
    assert base_source_id("rdw-tgk") == "rdw-tgk"
    entry = {"id": "manual", "name": "M", "licence": LIC, "status": "active",
             "use": "cited-facts", "decision": "068"}  # fmt: skip
    reg = parse_registry({"sources": [entry]})
    assert reg.canonical(citation_id("manual", "u", "n")) == "manual"
    assert reg.releasable(citation_id("manual", "u", "n"))
    assert not reg.releasable("nosuch-cite-1a2b3c4d")  # unknown base stays unknown
    open_reg = parse_registry({"sources": [entry, {"id": "rdw", "name": "RDW", "licence": "CC0-1.0",
                                                   "status": "active"}]})  # fmt: skip
    assert open_reg.canonical("rdw-cite-1a2b3c4d") == "rdw-cite-1a2b3c4d"  # review #255
    assert not open_reg.releasable("rdw-cite-1a2b3c4d")


def test_source_id_check_passes_after_split_and_fails_on_the_release_4_shape() -> None:
    rs, sources, _ = built()
    good = {"rows": rs, "sources": list(sources.values())}
    assert check_source_ids(good, facts(), CITED).status == "pass"
    bad = {"rows": rows(), "sources": [dict(VW), facts()[2]["source"]]}  # no split: release 4
    c = check_source_ids(bad, facts(), CITED)
    assert c.blocking and c.status == "fail"
    assert c.details["error_count"] == 4  # 2 facts without a citation + 2 collapsed entries


def test_source_id_check_catches_a_renamed_citation_and_duplicates() -> None:
    rs, sources, _ = built()
    src = copy.deepcopy(list(sources.values()))
    cid = rs[0]["provenance"]["heat_pump"]["source_ids"][0]
    next(s for s in src if s["id"] == cid)["name"] = "Something else"
    c = check_source_ids({"rows": rs, "sources": [*src, src[0]]}, facts(), CITED)
    text = " ".join(c.details["errors"])
    assert c.status == "fail" and "Something else" in text and "more than once" in text


def test_cited_bases_match_the_merge() -> None:
    assert CITED_BASES == CITED_SOURCES


def test_attribution_gaps(tmp_path: Path) -> None:
    (tmp_path / "variants.csv").write_text(
        "variant_id,wltp_range_km,wltp_range_km_sources\nx,400,rdw;seed-manual\n", "utf-8"
    )
    (tmp_path / "ATTRIBUTION.md").write_text("| RDW (`rdw`) | RDW | CC0 | RDW |\n", "utf-8")
    assert attribution_gaps(tmp_path) == ["seed-manual"]


def test_latest_release_open_data_has_no_attribution_gap() -> None:
    """A-37 S8 counted 'manual' in 2 353 release-4 CSV cells: they were `seed-manual`, which has
    its ATTRIBUTION row; `manual` and `maker-docs` never enter the CC BY bundle. Checked on the
    latest release (the one CI fetches), whatever its number."""
    releases = Path(__file__).resolve().parents[2] / "data" / "releases"
    n = (releases / "latest").read_text(encoding="utf-8").strip()
    open_dir = releases / n / "open"
    assert (open_dir / "variants.csv").exists(), "run `uv run ev release fetch latest` first"
    assert attribution_gaps(open_dir) == []
