"""T-081: used price bands per variant, build year and country. Fixtures only, no network."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Any

import pytest
import yaml

from ev_pipeline.derive import used_price as up

GEN = "2026-11-15T01:00:00Z"
CURVE = up.load_params()["curves"]["default"]


def fact(vid: str, cc: str, amount: float, src: str = "rdw", unit: str = "EUR") -> dict[str, Any]:
    return {
        "field": "price_new",
        "subject_type": "variant",
        "subject_id": vid,
        "value": amount,
        "country": cc,
        "unit": unit,
        "source": {"id": src},
    }


def row(vid: str = "m-gen1-a", ys: int = 2022, ye: int | None = None) -> dict[str, Any]:
    return {"variant_id": vid, "generation_id": "m-gen1", "year_start": ys, "year_end": ye}


def run(
    tmp_path: Path,
    rows: list[dict[str, Any]],
    facts: list[tuple[dict[str, Any], int | None]],
    **over: Any,
) -> up.UsedPriceResult:
    p = up.load_params()
    p.pop("fitted", None)  # T-113: these cases pin the published curve (fit: test_depreciation)
    p.update(over)
    pf = tmp_path / "params.yaml"
    pf.write_text(yaml.safe_dump(p))
    if not (tmp_path / "sources.yaml").exists():
        (tmp_path / "sources.yaml").write_text(yaml.safe_dump(REGISTRY))
    return up.build_used_prices(
        rows, [f for f, _ in facts], [y for _, y in facts], tmp_path, 9, GEN, pf
    )


def bands(res: up.UsedPriceResult, vid: str, cc: str) -> dict[int, dict[str, Any]]:
    assert res.document
    v = next((v for v in res.document["variants"] if v["variant_id"] == vid), None)
    return {b["build_year"]: b for b in ((v or {}).get("bands", {}).get(cc) or [])}


def test_curve_anchors_and_interpolation() -> None:
    assert up.kept_share(3, CURVE) == pytest.approx(0.515)
    assert up.kept_share(3.5, CURVE) == pytest.approx((0.515 + 0.465) / 2)
    assert up.kept_share(13, CURVE) is None  # beyond max_age: no band
    assert up.kept_share(11, CURVE) == pytest.approx(0.277 * 0.277 / 0.301)


def test_age_from_mid_build_year() -> None:
    assert up.age_at(2023, date(2026, 7, 1), 7) == pytest.approx(3.0, abs=0.01)
    assert up.age_at(2026, date(2026, 3, 1), 7) == 0.0


def test_model_band_uses_that_years_list_price(tmp_path: Path) -> None:
    res = run(
        tmp_path,
        [row(ys=2022, ye=2023)],
        [(fact("m-gen1-a", "NL", 50000), 2022), (fact("m-gen1-a", "NL", 40000), 2023)],
    )
    b = bands(res, "m-gen1-a", "NL")
    age = up.age_at(2022, date(2026, 11, 15), 7)
    med = 50000 * up.kept_share(age, CURVE)  # type: ignore[operator]
    assert b[2022]["median"] == round(med / 100) * 100
    assert b[2022]["p25"] == round(med * 0.88 / 100) * 100
    assert b[2022]["samples"] == 0 and b[2022]["estimate"] is True and b[2022]["method"] == "model"
    assert b[2022]["list_basis"] == "year" and b[2023]["list_price"] == 40000
    assert b[2022]["currency"] == "EUR"


def test_nearest_year_within_gap_and_low_confidence(tmp_path: Path) -> None:
    res = run(tmp_path, [row(ys=2020, ye=2024)], [(fact("m-gen1-a", "NL", 40000), 2022)])
    b = bands(res, "m-gen1-a", "NL")
    assert b[2020]["list_basis"] == "nearest_year" and b[2020]["confidence"] == "low"
    assert b[2024]["list_basis"] == "nearest_year"
    res2 = run(tmp_path, [row(ys=2019, ye=2019)], [(fact("m-gen1-a", "NL", 40000), 2022)])
    assert bands(res2, "m-gen1-a", "NL") == {}  # 3 years away: no list price, no guess


def test_cross_country_vat_adjusted_not_for_uk(tmp_path: Path) -> None:
    # Pinned params (T-173): UK is not a target and there is no fx table.
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "NL", 48400), 2024)],
        cross_country_from="NL",
        cross_country_to=["DE", "FR", "BE", "ES", "IT"],
        fx={},
    )
    de = bands(res, "m-gen1-a", "DE")[2024]
    assert de["list_basis"] == "from_nl_vat_adjusted"
    assert de["list_price"] == round(48400 / 1.21 * 1.19 / 100) * 100
    assert de["confidence"] == "low"
    assert bands(res, "m-gen1-a", "UK") == {}


FX = {"GBP": {"annual": {2024: 0.84662}, "source": {"name": "ECB", "url": "https://x"}}}


def test_cross_country_next_base_when_nl_has_no_price(tmp_path: Path) -> None:
    # T-173: Volvo EX30 had a BE list price only; DE now gets it, moved to German VAT.
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "BE", 44240, "manual"), 2024)],
        cross_country_from=["NL", "BE", "DE"],
        cross_country_to=["DE", "FR", "BE", "ES", "IT"],
    )
    de = bands(res, "m-gen1-a", "DE")[2024]
    assert de["list_basis"] == "from_be_vat_adjusted"
    assert de["list_price"] == round(44240 / 1.21 * 1.19 / 100) * 100
    assert de["confidence"] == "low"
    assert bands(res, "m-gen1-a", "NL") == {}  # NL is not a target country


def test_cross_country_prefers_the_first_base(tmp_path: Path) -> None:
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "NL", 48400), 2024), (fact("m-gen1-a", "BE", 30000, "manual"), 2024)],
        cross_country_from=["NL", "BE"],
        cross_country_to=["DE"],
    )
    assert bands(res, "m-gen1-a", "DE")[2024]["list_basis"] == "from_nl_vat_adjusted"


def test_uk_from_nl_price_converted_at_the_years_rate(tmp_path: Path) -> None:
    # T-172: NL price ex Dutch VAT, plus UK VAT, x the year's EUR->GBP annual average.
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "NL", 48400), 2024)],
        cross_country_from=["NL"],
        cross_country_to=["UK"],
        fx=FX,
    )
    uk = bands(res, "m-gen1-a", "UK")[2024]
    assert uk["currency"] == "GBP"
    assert uk["list_basis"] == "from_nl_vat_fx_adjusted"
    assert uk["list_price"] == round(48400 / 1.21 * 1.20 * 0.84662 / 100) * 100
    assert uk["list_fx"] == {
        "rate": 0.84662,
        "year": 2024,
        "per": "EUR",
        "source": FX["GBP"]["source"],
    }
    assert uk["confidence"] == "low"


def test_uk_conversion_needs_a_rate(tmp_path: Path) -> None:
    common = {"cross_country_from": ["NL"], "cross_country_to": ["UK"]}
    facts = [(fact("m-gen1-a", "NL", 48400), 2020)]
    assert (
        bands(run(tmp_path, [row(ys=2020, ye=2020)], facts, fx={}, **common), "m-gen1-a", "UK")
        == {}
    )
    # 2020 is 4 years from the only rate (2024): more than max_year_gap, so no band.
    res = run(tmp_path, [row(ys=2020, ye=2020)], facts, fx=FX, **common)
    assert bands(res, "m-gen1-a", "UK") == {}


def test_uk_own_gbp_price_beats_conversion(tmp_path: Path) -> None:
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [
            (fact("m-gen1-a", "NL", 48400), 2024),
            (fact("m-gen1-a", "UK", 39990, "manual", "GBP"), 2024),
        ],
        cross_country_from=["NL"],
        cross_country_to=["UK"],
        fx=FX,
    )
    uk = bands(res, "m-gen1-a", "UK")[2024]
    assert uk["list_basis"] == "year" and "list_fx" not in uk


def test_own_country_price_beats_cross_country(tmp_path: Path) -> None:
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "NL", 48400), 2024), (fact("m-gen1-a", "DE", 45000, "openev"), 2024)],
    )
    de = bands(res, "m-gen1-a", "DE")[2024]
    assert de["list_basis"] == "year" and de["list_source_ids"] == ["openev"]


def test_uk_band_in_gbp(tmp_path: Path) -> None:
    res = run(
        tmp_path, [row(ys=2024, ye=2024)], [(fact("m-gen1-a", "UK", 40000, "x", "GBP"), 2024)]
    )
    assert bands(res, "m-gen1-a", "UK")[2024]["currency"] == "GBP"


def test_facts_without_year_or_bad_value_are_ignored(tmp_path: Path) -> None:
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "NL", 48400), None), (fact("m-gen1-a", "NL", 0), 2024)],
    )
    assert bands(res, "m-gen1-a", "NL") == {}
    assert res.log["bands"]["NL not enough data"] == 1


def test_old_build_years_extrapolated_low_confidence(tmp_path: Path) -> None:
    res = run(tmp_path, [row(ys=2019, ye=2019)], [(fact("m-gen1-a", "NL", 40000), 2019)])
    assert bands(res, "m-gen1-a", "NL")[2019]["confidence"] == "low"


def write_samples(tmp_path: Path, doc: dict[str, Any], name: str = "nl-m-gen1.yaml") -> None:
    d = tmp_path / "manual" / "prices"
    d.mkdir(parents=True, exist_ok=True)
    (d / name).write_text(yaml.safe_dump(doc))


SRC = {
    "name": "Test market search results",
    "url": "https://www.market.example/l/auto-s/q/m/",
}
# A-35 S2: samples count only from a registry entry that may feed our aggregates.
REGISTRY: dict[str, Any] = {
    "schema": "sources/v1",
    "sources": [
        {"id": "test-market", "name": "Test market", "licence": "none (site terms)",
         "status": "active", "use": "aggregates-only", "decision": "060",
         "site_hosts": ["www.market.example"]},
        {"id": "blocked-market", "name": "Blocked market", "licence": "none",
         "status": "blocked", "use": "aggregates-only", "decision": "060",
         "site_hosts": ["www.blocked.example"]},
        {"id": "no-decision", "name": "No decision", "licence": "none", "status": "active",
         "site_hosts": ["www.nodecision.example"]},
    ],
}  # fmt: skip


def test_fresh_variant_samples_replace_model_and_are_backtested(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "variant_id": "m-gen1-a",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 12, "p25": 22000, "median": 24000, "p75": 26000}],
        },
    )
    res = run(tmp_path, [row(ys=2022, ye=2022)], [(fact("m-gen1-a", "NL", 50000), 2022)])
    b = bands(res, "m-gen1-a", "NL")[2022]
    assert b["method"] == "samples" and b["samples"] == 12 and b["estimate"] is False
    assert b["basis"] == "band" and b["scope"] == "variant"
    bt = res.document["backtest"]  # type: ignore[index]
    assert bt["rows_compared"] == 1 and bt["gate"] is False
    model = 50000 * up.kept_share(up.age_at(2022, date(2026, 11, 15), 7), CURVE)  # type: ignore[operator]
    assert bt["rows"][0]["error"] == pytest.approx(model / 24000 - 1, abs=1e-3)


def test_too_few_or_stale_samples_keep_the_model_band(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "variant_id": "m-gen1-a",
            "observed_at": "2026-01-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [
                {"build_year": 2022, "n": 12, "median": 24000},
                {"build_year": 2023, "n": 3, "median": 30000},
            ],
        },
    )
    res = run(
        tmp_path,
        [row(ys=2022, ye=2023)],
        [(fact("m-gen1-a", "NL", 50000), 2022), (fact("m-gen1-a", "NL", 50000), 2023)],
    )
    b = bands(res, "m-gen1-a", "NL")
    assert b[2022]["method"] == "model" and b[2023]["method"] == "model"
    assert res.document["backtest"]["rows_compared"] == 2  # type: ignore[index]


def test_generation_samples_give_generation_bands_and_backtest(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "generation_id": "m-gen1",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 20, "p25": 20000, "median": 23000, "p75": 25000}],
        },
    )
    rows = [row("m-gen1-a", 2022, 2022), row("m-gen1-b", 2022, 2022)]
    res = run(
        tmp_path,
        rows,
        [(fact("m-gen1-a", "NL", 40000), 2022), (fact("m-gen1-b", "NL", 60000), 2022)],
    )
    doc = res.document
    assert doc and doc["generation_bands"][0]["samples"] == 20
    assert doc["generation_bands"][0]["period"] == "2026-11"
    # Decision 069: the generation's band stands in for each variant, labelled scope generation
    for vid in ("m-gen1-a", "m-gen1-b"):
        b = bands(res, vid, "NL")[2022]
        assert (b["basis"], b["scope"], b["method"], b["median"], b["samples"]) == (
            "band", "generation", "samples", 23000, 20
        )  # fmt: skip
        assert b["source_id"] == "test-market" and b["date"] == "2026-11-01"
    assert doc["backtest"]["rows"][0]["subject"] == "m-gen1"


def test_generation_band_only_where_it_has_the_year_and_country(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "generation_id": "m-gen1",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 20, "median": 23000}],
        },
    )
    res = run(
        tmp_path,
        [row(ys=2022, ye=2023)],
        [(fact("m-gen1-a", cc, 50000), y) for cc in ("NL", "DE") for y in (2022, 2023)],
    )
    nl, de = bands(res, "m-gen1-a", "NL"), bands(res, "m-gen1-a", "DE")
    assert nl[2022]["scope"] == "generation" and nl[2023]["basis"] == "estimate"
    assert de[2022]["basis"] == "estimate" and "scope" not in de[2022]  # NL band stays in NL
    assert res.log["bands"]["NL generation samples"] == 1


def test_variant_band_beats_generation_band(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "generation_id": "m-gen1",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 20, "median": 23000}],
        },
    )
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "variant_id": "m-gen1-a",
            "observed_at": "2026-10-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 6, "median": 27000}],
        },
        "nl-m-gen1-a.yaml",
    )
    rows = [row("m-gen1-a", 2022, 2022), row("m-gen1-b", 2022, 2022)]
    res = run(tmp_path, rows, [(fact(v, "NL", 50000), 2022) for v in ("m-gen1-a", "m-gen1-b")])
    a, b = bands(res, "m-gen1-a", "NL")[2022], bands(res, "m-gen1-b", "NL")[2022]
    assert (a["scope"], a["median"]) == ("variant", 27000)
    assert (b["scope"], b["median"]) == ("generation", 23000)


def test_generation_band_above_own_list_price_falls_back_to_the_estimate(tmp_path: Path) -> None:
    """T-181 (Juniper LR RWD NL): a mixed-trim generation band above a cheaper trim's own
    list price for that year is not shown for that trim; a dearer trim keeps it."""
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "generation_id": "m-gen1",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 20, "median": 53800}],
        },
    )
    rows = [row("m-gen1-a", 2022, 2022), row("m-gen1-b", 2022, 2022)]
    facts = [(fact("m-gen1-a", "NL", 51340), 2022), (fact("m-gen1-b", "NL", 55590), 2022)]
    res = run(tmp_path, rows, facts)
    a, b = bands(res, "m-gen1-a", "NL")[2022], bands(res, "m-gen1-b", "NL")[2022]
    assert a["basis"] == "estimate" and a["median"] < 51340 and a["list_price"] == 51300
    assert (b["scope"], b["median"]) == ("generation", 53800)
    assert res.log["generation_bands_above_own_list_price"] == [
        "m-gen1-a NL 2022: band median 53800 > list 51340"
    ]
    assert res.log["bands"]["NL generation band above own list price"] == 1


def test_stale_or_small_generation_samples_do_not_stand_in(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "generation_id": "m-gen1",
            "observed_at": "2026-01-01",  # older than max_sample_age_days
            "currency": "EUR",
            "source": SRC,
            "rows": [{"build_year": 2022, "n": 20, "median": 23000},
                     {"build_year": 2023, "n": 2, "median": 25000}],
        },
    )  # fmt: skip
    res = run(
        tmp_path,
        [row(ys=2022, ye=2023)],
        [(fact("m-gen1-a", "NL", 50000), 2022), (fact("m-gen1-a", "NL", 50000), 2023)],
    )
    b = bands(res, "m-gen1-a", "NL")
    assert b[2022]["basis"] == "estimate" and b[2023]["basis"] == "estimate"


def test_bad_sample_files_are_reported_not_fatal(tmp_path: Path) -> None:
    write_samples(
        tmp_path,
        {
            "country": "NL",
            "variant_id": "m-gen1-a",
            "observed_at": "2026-11-01",
            "currency": "EUR",
            "source": {"name": "x"},
            "rows": [{"build_year": 2022}],
        },
    )
    write_samples(tmp_path, {"country": "NL"}, "b.yaml")
    res = run(tmp_path, [row()], [])
    assert len(res.log["sample_problems"]) == 2


def test_no_samples_note_and_coverage_lines(tmp_path: Path) -> None:
    res = run(tmp_path, [row(ys=2024, ye=2024)], [(fact("m-gen1-a", "NL", 40000), 2024)])
    assert res.document["backtest"]["note"] == "No manual samples yet"  # type: ignore[index]
    text = "\n".join(up.coverage_lines(res.log))
    assert "| NL | 1 | 0 | 0 |" in text and "no samples yet" in text
    json.dumps(res.document)


def test_release_ships_used_prices_and_qa_backtest(tmp_path: Path) -> None:
    from test_t059_sections import NOW
    from test_t059_sections import data_dir as make_data_dir

    from ev_pipeline.release.build import build_release, write_release

    d = make_data_dir.__wrapped__(tmp_path)  # type: ignore[attr-defined]
    res = build_release(d, now=NOW)
    assert res.used_prices is not None
    out = write_release(res, d, extras={})
    assert (out / up.FILE_NAME).exists()
    qa = json.loads((out / "qa.json").read_text())
    assert qa["backtest_used_prices"]["gate"] is False
    assert "## Used price bands (T-081, estimates)" in (out / "coverage.md").read_text()


# --- source gate (T-111, QA A-35 S2) ------------------------------------------------------


def _variant_sample(url: str, **src: Any) -> dict[str, Any]:
    return {
        "country": "NL",
        "variant_id": "m-gen1-a",
        "observed_at": "2026-11-01",
        "currency": "EUR",
        "source": {"name": "x", "url": url, **src},
        "rows": [{"build_year": 2022, "n": 12, "p25": 22000, "median": 24000, "p75": 26000}],
    }


@pytest.mark.parametrize(
    ("url", "extra", "reason"),
    [
        ("https://www.autoscout24.nl/lst/m/one", {}, "not in data/sources.yaml"),
        ("https://www.blocked.example/q/", {}, "blocked-market: status blocked"),
        ("https://www.nodecision.example/q/", {}, "no-decision: no named licence"),
        ("https://www.market.example/q/", {"id": "unknown-id"}, "unknown-id: not in"),
    ],
)
def test_samples_from_a_source_that_is_not_allowed_are_dropped(
    tmp_path: Path, url: str, extra: dict[str, Any], reason: str
) -> None:
    write_samples(tmp_path, _variant_sample(url, **extra))
    res = run(tmp_path, [row(ys=2022, ye=2022)], [(fact("m-gen1-a", "NL", 50000), 2022)])
    assert bands(res, "m-gen1-a", "NL")[2022]["method"] == "model"
    dropped = res.log["sample_files_dropped_by_source_gate"]
    assert list(dropped) == ["nl-m-gen1.yaml"] and reason in dropped["nl-m-gen1.yaml"]
    assert res.log["sample_rows"] == 0 and res.log["sample_rows_read"] == 1
    assert res.document["backtest"]["rows_compared"] == 0  # type: ignore[index]


def test_allowed_sample_band_carries_its_registry_id(tmp_path: Path) -> None:
    write_samples(tmp_path, _variant_sample("https://www.market.example/l/q/"))
    res = run(tmp_path, [row(ys=2022, ye=2022)], [(fact("m-gen1-a", "NL", 50000), 2022)])
    b = bands(res, "m-gen1-a", "NL")[2022]
    assert b["method"] == "samples" and b["source_id"] == "test-market"
    assert res.log["sample_files_dropped_by_source_gate"] == {}


def test_missing_registry_drops_every_sample(tmp_path: Path) -> None:
    write_samples(tmp_path, _variant_sample("https://www.market.example/l/q/"))
    (tmp_path / "sources.yaml").write_text("")  # present but empty: nothing is listed
    res = run(tmp_path, [row(ys=2022, ye=2022)], [(fact("m-gen1-a", "NL", 50000), 2022)])
    assert bands(res, "m-gen1-a", "NL")[2022]["method"] == "model"
    p = up.load_params()
    pf = tmp_path / "p.yaml"
    pf.write_text(yaml.safe_dump(p))
    (tmp_path / "sources.yaml").unlink()
    res = up.build_used_prices(
        [row(ys=2022, ye=2022)], [fact("m-gen1-a", "NL", 50000)], [2022], tmp_path, 9, GEN, pf
    )
    assert res.log["sample_rows"] == 0 and res.log["sample_files_dropped_by_source_gate"]


def test_repo_samples_all_pass_the_repo_registry() -> None:
    """Every file in data/manual/prices/ resolves to an allowed sources.yaml entry (S2)."""
    from ev_pipeline.release.gate import load_registry

    data = Path(__file__).resolve().parents[2] / "data"
    samples, problems = up.load_samples(data / "manual" / "prices")
    assert samples and not problems
    kept, dropped = up.gate_samples(samples, load_registry(data / "sources.yaml"))
    assert dropped == {}
    assert {s["source_id"] for s in kept} == {"marktplaats", "2dehands"}


def test_registry_marketplaces_never_ship_as_sources() -> None:
    """aggregates-only: the release licence gate still blocks them (values never ship)."""
    from ev_pipeline.net import load_hosts
    from ev_pipeline.release.gate import load_registry

    path = Path(__file__).resolve().parents[2] / "data" / "sources.yaml"
    reg = load_registry(path)
    for sid in ("marktplaats", "2dehands"):
        assert reg.reason_blocked(sid) is not None
        assert reg.aggregate_input_problem(sid) is None
        assert reg.sources[sid].site_hosts
        with pytest.raises(ValueError, match="no `hosts:`"):  # never a pipeline fetch target
            load_hosts(sid, path)


def test_registry_entries_have_no_split_values() -> None:
    """A comma inside an unquoted flow-mapping value splits it into a stray null key (the
    2dehands owner did this in the first T-111 draft). Every key must carry a value."""
    path = Path(__file__).resolve().parents[2] / "data" / "sources.yaml"
    doc = yaml.safe_load(path.read_text(encoding="utf-8"))
    bad = [(s.get("id"), k) for s in doc["sources"] for k, v in s.items() if v is None]
    assert bad == []


def test_cross_country_backtest_compares_moved_and_own_price() -> None:
    # T-173 / T-172 (G-10): one EUR pair (DE) and one GBP pair (UK) from one NL price.
    facts = [
        fact("m-gen1-a", "NL", 48400),
        fact("m-gen1-a", "DE", 47600, "openev"),
        fact("m-gen1-a", "UK", 40000, "manual", "GBP"),
    ]
    prices = up.list_prices(facts, [2024, 2024, 2024])
    p = {
        **up.load_params(),
        "cross_country_from": ["NL"],
        "cross_country_to": ["DE", "UK"],
        "fx": FX,
    }
    bt = up.cross_country_backtest(prices, p)
    assert bt["rows_compared"] == 2
    de = next(r for r in bt["worst"] if r["country"] == "DE")
    assert de["moved"] == round(48400 / 1.21 * 1.19) and de["error"] == round(
        47600 / 47600 - 1 + (48400 / 1.21 * 1.19) / 47600 - 1, 3
    )
    uk = next(r for r in bt["worst"] if r["country"] == "UK")
    assert uk["moved"] == round(48400 / 1.21 * 1.2 * 0.84662)
    assert set(bt["by_country"]) == {"DE", "UK"}


def test_cross_country_skips_the_target_itself_and_tries_the_next_base(tmp_path: Path) -> None:
    # Review #252: BE in the base list must not end the search for BE's own price.
    res = run(
        tmp_path,
        [row(ys=2024, ye=2024)],
        [(fact("m-gen1-a", "DE", 47600, "openev"), 2024)],
        cross_country_from=["NL", "BE", "DE"],
        cross_country_to=["BE", "FR"],
    )
    assert bands(res, "m-gen1-a", "BE")[2024]["list_basis"] == "from_de_vat_adjusted"
    assert bands(res, "m-gen1-a", "FR")[2024]["list_basis"] == "from_de_vat_adjusted"
