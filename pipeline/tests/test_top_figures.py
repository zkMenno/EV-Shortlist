"""T-178: release QA report of top-generation variants missing hero figures. Fixtures only."""

from __future__ import annotations

from ev_pipeline.qa.top_figures import check_top_figures


def _cat() -> dict:
    gens = [{"id": f"g{i}", "popularity": {"rank": i}} for i in range(1, 4)]
    gens.append({"id": "g-unranked", "popularity": None})
    rows = [
        {
            "variant_id": "g1-a",
            "generation_id": "g1",
            "real_range_km": 400.0,
            "dc_km_per_20min": 200.0,
            "boot_l": None,
        },
        {
            "variant_id": "g2-a",
            "generation_id": "g2",
            "real_range_km": None,
            "dc_km_per_20min": None,
            "boot_l": 400.0,
        },
        {
            "variant_id": "g3-a",
            "generation_id": "g3",
            "real_range_km": 300.0,
            "dc_km_per_20min": None,
            "boot_l": 300.0,
        },
        # outside the top 2 / unranked: never counted
        {
            "variant_id": "gu-a",
            "generation_id": "g-unranked",
            "real_range_km": None,
            "dc_km_per_20min": None,
            "boot_l": None,
        },
    ]
    return {"generations": gens, "rows": rows}


def test_counts_only_top_n_variants_and_is_report_only() -> None:
    c = check_top_figures(_cat(), top_n=2)
    assert c.id == "top_figures"
    assert c.blocking is False and c.status == "info"
    f = c.details["fields"]
    assert c.details["variants"] == 2
    assert f["real_range_km"] == {"missing": 1, "of": 2, "variants": ["g2-a"]}
    assert f["dc_km_per_20min"]["variants"] == ["g2-a"]
    assert f["boot_l"]["variants"] == ["g1-a"]
    assert "real_range_km 1/2 missing" in c.summary


def test_skipped_without_ranks() -> None:
    c = check_top_figures({"generations": [], "rows": []})
    assert c.status == "skipped" and c.blocking is False
