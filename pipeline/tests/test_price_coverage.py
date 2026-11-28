"""T-173: release QA price coverage of the most popular generations. Fixtures only."""

from __future__ import annotations

from typing import Any

from ev_pipeline.qa.price_coverage import check_price_coverage, top_generations


def catalogue(n: int) -> dict[str, Any]:
    gens = [{"id": f"g{i}", "popularity": {"rank": i}} for i in range(1, n + 1)]
    gens.append({"id": "unranked", "popularity": None})
    return {"generations": gens}


def used(priced: dict[str, list[int]], counted: dict[str, list[int]] | None = None) -> dict:
    variants: dict[str, dict[str, Any]] = {}
    for cc, ranks in priced.items():
        for i in ranks:
            v = variants.setdefault(
                f"g{i}", {"variant_id": f"g{i}-a", "generation_id": f"g{i}", "bands": {}}
            )
            v["bands"][cc] = [{"build_year": 2022, "basis": "estimate"}]
    gen_bands = [
        {"generation_id": f"g{i}", "country": cc, "basis": "band"}
        for cc, ranks in (counted or {}).items()
        for i in ranks
    ]
    return {"variants": list(variants.values()), "generation_bands": gen_bands}


CFG = {"top_n": 10, "min_share": 0.8, "countries": ["NL", "UK"]}


def test_top_generations_by_rank_skip_unranked() -> None:
    assert top_generations(catalogue(12), 10) == [f"g{i}" for i in range(1, 11)]


def test_blocking_fail_when_a_country_is_under_the_share() -> None:
    u = used({"NL": list(range(1, 11)), "UK": list(range(1, 8))})  # UK 7/10
    c = check_price_coverage(catalogue(12), u, ["NL", "UK"], CFG)
    assert c.blocking and c.status == "fail"
    assert "UK 7/10" in c.summary
    assert c.details["countries"]["UK"]["missing"] == ["g8", "g9", "g10"]


def test_exactly_the_share_passes() -> None:
    u = used({"NL": list(range(1, 9)), "UK": list(range(3, 11))})  # 8/10 each
    c = check_price_coverage(catalogue(12), u, ["NL", "UK"], CFG)
    assert c.status == "pass"


def test_rank_11_does_not_count() -> None:
    u = used({"NL": list(range(1, 8)) + [11, 12], "UK": list(range(1, 11))})
    assert check_price_coverage(catalogue(12), u, ["NL", "UK"], CFG).status == "fail"


def test_generation_band_counts_and_is_counted_as_band() -> None:
    u = used({"NL": list(range(1, 9)), "UK": list(range(1, 9))}, counted={"NL": [9, 10]})
    c = check_price_coverage(catalogue(12), u, ["NL", "UK"], CFG)
    nl = c.details["countries"]["NL"]
    assert nl["priced"] == 10 and nl["counted_band"] == 2 and nl["estimate_only"] == 8


def test_without_config_it_reports_only() -> None:
    c = check_price_coverage(catalogue(40), used({"NL": [1]}), ["NL", "UK"], None)
    assert not c.blocking and c.status == "flag" and "report only" in c.summary
    assert c.details["top_n"] == 30


def test_no_used_prices_file_fails_when_blocking() -> None:
    c = check_price_coverage(catalogue(12), None, ["NL"], {**CFG, "countries": ["NL"]})
    assert c.status == "fail"
