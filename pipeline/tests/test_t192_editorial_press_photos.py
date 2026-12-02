"""T-192: editorial-press OEM studio photos + hard CC BY open-data separation (Decision 100).

Offline unit tests: no network calls.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Any

import jsonschema
import pytest

from ev_pipeline.images.photos import (
    EDITORIAL_PRESS_LICENCE,
    EDITORIAL_USAGE_SCOPE,
    licence_allowed,
    parse_photos,
)
from ev_pipeline.images.qa import check_images
from ev_pipeline.opendata import bundle as ob
from ev_pipeline.qa.check_release import check_release
from ev_pipeline.qa.checks import check_open_licence_separation
from ev_pipeline.release.build import _flat_facts, _write_parquet
from ev_pipeline.release.gate import load_registry

TODAY = date(2026, 12, 2)
GENS = {"renault-megane-e-tech-gen1", "tesla-model-3-highland"}
QA = Path(__file__).parent / "fixtures" / "qa"
SCHEMA_PATH = (
    Path(__file__).resolve().parents[2] / "packages" / "schema" / "schemas" / "ev.schema.json"
)


def editorial(**kw: Any) -> dict[str, Any]:
    entry: dict[str, Any] = {
        "generation_id": "renault-megane-e-tech-gen1",
        "source": "press",
        "make_id": "renault",
        "source_url": "https://en.media.renaultgroup.com/news/megane-e-tech",
        "page_url": "https://en.media.renaultgroup.com/news/megane-e-tech",
        "file_url": "https://cdn.group.renault.com/ren/master/renault-new-cars/product-plans/megane-e-tech/photo.jpg",
        "licence": EDITORIAL_PRESS_LICENCE,
        "site_only": True,
        "usage_scope": EDITORIAL_USAGE_SCOPE,
        "credit": "© Renault Press",
        "retrieved_at": "2026-12-02",
    }
    entry.update(kw)
    return entry


def test_editorial_press_parses_without_press_terms_allowed_and_fits_schema() -> None:
    terms = {"makers": [{"make_id": "renault", "verdict": "not_allowed", "photo_hosts": []}]}
    photos, problems = parse_photos({"photos": [editorial()]}, terms, GENS, TODAY)
    assert problems == []
    assert len(photos) == 1
    ph = photos[0]
    assert ph.source == "press"
    assert ph.licence == EDITORIAL_PRESS_LICENCE
    assert ph.site_only is True
    assert ph.usage_scope == EDITORIAL_USAGE_SCOPE
    assert ph.source_url == "https://en.media.renaultgroup.com/news/megane-e-tech"

    # Photo.field() omits site_only / usage_scope / source_url (GenerationImage extra=forbid)
    field = ph.field()
    assert "site_only" not in field
    assert "usage_scope" not in field
    assert "source_url" not in field

    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    gen_img_schema = {"$defs": schema["$defs"], "$ref": "#/$defs/GenerationImage"}
    instance = {
        "files": [
            {
                "width": 800,
                "path": "images/renault-megane-e-tech-gen1-deadbeef-800.webp",
                "bytes": 12345,
                "sha256": "a" * 64,
            }
        ],
        **field,
    }
    jsonschema.validate(instance, gen_img_schema)


def test_editorial_press_page_url_defaults_to_source_url() -> None:
    entry = editorial()
    entry.pop("page_url")
    photos, problems = parse_photos({"photos": [entry]}, None, GENS, TODAY)
    assert problems == []
    assert photos[0].page_url == entry["source_url"]


@pytest.mark.parametrize(
    ("patch", "needle"),
    [
        ({"site_only": False}, "site_only: true"),
        ({"site_only": None}, "site_only: true"),
        ({"usage_scope": "cc-by"}, "usage_scope"),
        ({"source_url": "http://insecure.example/page"}, "https source_url"),
        ({"source_url": ""}, "https source_url"),
        ({"make_id": ""}, "make_id"),
        ({"credit": "Photo: Renault"}, "© <Brand> Press"),
        ({"credit": "© Renault"}, "© <Brand> Press"),
        ({"source": "commons"}, "not allowed"),
    ],
)
def test_editorial_press_validation_rejects_bad_entries(patch: dict[str, Any], needle: str) -> None:
    photos, problems = parse_photos({"photos": [editorial(**patch)]}, None, GENS, TODAY)
    assert photos == []
    assert len(problems) == 1
    assert needle in problems[0].reason


def test_licence_allowed_editorial_press() -> None:
    assert licence_allowed("press", "editorial-press") is True
    assert licence_allowed("press", "press-terms") is True
    assert licence_allowed("commons", "editorial-press") is False


def test_check_images_validates_editorial_press() -> None:
    ph = parse_photos({"photos": [editorial()]}, None, GENS, TODAY)[0][0]
    img = {
        "files": [
            {
                "width": 800,
                "path": "images/renault-megane-e-tech-gen1-deadbeef-800.webp",
                "bytes": 100,
                "sha256": "a" * 64,
            }
        ],
        **ph.field(),
    }
    assert check_images({"generations": [{"id": ph.generation_id, "image": img}]}).status == "pass"

    bad_credit = check_images(
        {"generations": [{"id": ph.generation_id, "image": {**img, "credit": "Renault"}}]}
    )
    assert bad_credit.blocking and bad_credit.status == "fail"
    assert any("© <Brand> Press" in p for p in bad_credit.details["problems"])

    no_make = check_images(
        {"generations": [{"id": ph.generation_id, "image": {**img, "make_id": None}}]}
    )
    assert no_make.blocking and no_make.status == "fail"
    assert any("make_id" in p for p in no_make.details["problems"])


def test_open_bundle_excludes_editorial_press_and_passes_separation_check(tmp_path: Path) -> None:
    cat = json.loads((QA / "catalogue.json").read_text(encoding="utf-8"))
    ph = parse_photos({"photos": [editorial()]}, None, GENS, TODAY)[0][0]
    img = {
        "files": [
            {
                "width": 800,
                "path": "images/renault-megane-e-tech-gen1-deadbeef-800.webp",
                "bytes": 100,
                "sha256": "a" * 64,
            }
        ],
        **ph.field(),
    }
    cat["generations"] = [{"id": ph.generation_id, "image": img}]
    for row in cat["rows"]:
        row["image"] = img  # stray row-level image must never leak into open/

    ob.write_open_bundle(cat, load_registry(QA / "sources.yaml"), tmp_path)
    open_dir = tmp_path / "open"

    sep = check_open_licence_separation(open_dir, cat)
    assert sep.blocking is True
    assert sep.status == "pass"
    assert sep.details["error_count"] == 0

    csv_text = (open_dir / "variants.csv").read_text(encoding="utf-8")
    json_text = (open_dir / "variants.json").read_text(encoding="utf-8")
    attr_text = (open_dir / "ATTRIBUTION.md").read_text(encoding="utf-8")
    assert "editorial-press" not in csv_text
    assert "editorial-press" not in json_text
    assert ph.file_url not in csv_text
    assert ph.file_url not in json_text
    assert "maker-press-photos" not in attr_text
    assert "excluded from this CC BY 4.0 download" in attr_text


@pytest.mark.parametrize(
    "leak_kind", ["image_file", "images_dir", "csv_token", "json_url", "attr_row"]
)
def test_open_licence_separation_blocks_every_leak(tmp_path: Path, leak_kind: str) -> None:
    cat = json.loads((QA / "catalogue.json").read_text(encoding="utf-8"))
    ph = parse_photos({"photos": [editorial()]}, None, GENS, TODAY)[0][0]
    img = {
        "files": [
            {
                "width": 800,
                "path": "images/renault-megane-e-tech-gen1-deadbeef-800.webp",
                "bytes": 100,
                "sha256": "a" * 64,
            }
        ],
        **ph.field(),
    }
    cat["generations"] = [{"id": ph.generation_id, "image": img}]
    ob.write_open_bundle(cat, load_registry(QA / "sources.yaml"), tmp_path)
    open_dir = tmp_path / "open"

    if leak_kind == "image_file":
        (open_dir / "leaked.webp").write_bytes(b"RIFF")
    elif leak_kind == "images_dir":
        (open_dir / "images").mkdir()
    elif leak_kind == "csv_token":
        p = open_dir / "variants.csv"
        p.write_text(p.read_text(encoding="utf-8") + "\neditorial-press\n", encoding="utf-8")
    elif leak_kind == "json_url":
        p = open_dir / "variants.json"
        doc = json.loads(p.read_text(encoding="utf-8"))
        doc["rows"][0]["note"] = ph.file_url
        p.write_text(json.dumps(doc), encoding="utf-8")
    elif leak_kind == "attr_row":
        p = open_dir / "ATTRIBUTION.md"
        p.write_text(
            p.read_text(encoding="utf-8")
            + "| Maker press (`maker-press-photos`) | OEM | editorial-press | © Renault Press |\n",
            encoding="utf-8",
        )

    sep = check_open_licence_separation(open_dir, cat)
    assert sep.blocking is True
    assert sep.status == "fail"
    assert sep.details["error_count"] >= 1


def test_check_release_runs_open_licence_separation_when_open_exists(tmp_path: Path) -> None:
    data = tmp_path / "data"
    data.mkdir()
    (data / "sources.yaml").write_text((QA / "sources.yaml").read_text(encoding="utf-8"))
    cat = json.loads((QA / "catalogue.json").read_text(encoding="utf-8"))
    facts = json.loads((QA / "facts.json").read_text(encoding="utf-8"))
    rel = data / "releases" / "1"
    rel.mkdir(parents=True)
    (rel / "catalogue.json").write_text(json.dumps(cat), encoding="utf-8")
    _write_parquet(rel / "facts.parquet", _flat_facts(facts, [None] * len(facts)))
    ob.write_open_bundle(cat, load_registry(data / "sources.yaml"), rel)

    rep = check_release(rel, data)
    assert rep["status"] == "pass"
    assert "open_licence_separation" in rep["checks"]

    (rel / "open" / "leak.webp").write_bytes(b"RIFF")
    rep_fail = check_release(rel, data)
    assert rep_fail["status"] == "fail"
    assert "open_licence_separation" in rep_fail["blocking_failures"]


def test_fetch_originals_accepts_verified_octet_stream_jpeg_and_rejects_junk(
    tmp_path: Path,
) -> None:
    import io

    import httpx
    from PIL import Image

    from ev_pipeline.images.store import fetch_originals

    buf = io.BytesIO()
    Image.new("RGB", (64, 48), (10, 20, 30)).save(buf, format="JPEG")
    valid_jpeg = buf.getvalue()

    ph_ok = parse_photos({"photos": [editorial()]}, None, GENS, TODAY)[0][0]
    ph_bad = parse_photos(
        {
            "photos": [
                editorial(
                    generation_id="tesla-model-3-gen1",
                    file_url="https://content.presspage.com/uploads/bad.jpg",
                )
            ]
        },
        None,
        GENS | {"tesla-model-3-gen1"},
        TODAY,
    )[0][0]

    def handler(request: httpx.Request) -> httpx.Response:
        if str(request.url) == ph_ok.file_url:
            return httpx.Response(
                200,
                content=valid_jpeg,
                headers={"content-type": "binary/octet-stream"},
            )
        return httpx.Response(
            200,
            content=b"<html>not an image</html>",
            headers={"content-type": "binary/octet-stream"},
        )

    transport = httpx.MockTransport(handler)
    rep = fetch_originals(
        [ph_ok, ph_bad],
        tmp_path,
        client_for=lambda _sid: httpx.Client(transport=transport),
        sleep=lambda _s: None,
    )
    assert rep.fetched == [ph_ok.generation_id]
    assert ph_bad.generation_id in rep.failed
    assert "not an image" in rep.failed[ph_bad.generation_id]
