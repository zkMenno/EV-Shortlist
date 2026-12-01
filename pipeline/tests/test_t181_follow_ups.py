"""T-181: data follow-ups from releases 5-7 and QA A-38 (no network: MockTransport only, G-12)."""

from __future__ import annotations

from datetime import date
from pathlib import Path

import httpx

from ev_pipeline import net
from ev_pipeline.commands.manual import check_links
from ev_pipeline.manual.facts import load_manual_dir
from ev_pipeline.release.gate import load_registry

REPO_DATA = Path(__file__).resolve().parents[2] / "data"
GONE = "https://cms.example.org/en/press-releases/car-123/download"
LIVE = "https://cms.example.org/en/press-releases/car-123"
MOVED = "https://cms.example.org/old"


def _client(seen: list[str]) -> httpx.Client:
    def handler(req: httpx.Request) -> httpx.Response:
        seen.append(f"{req.method} {req.url}")
        if req.url.path.endswith("/download"):
            return httpx.Response(404)
        if req.url.path == "/old":  # a redirect to a host nobody cited
            return httpx.Response(301, headers={"location": "https://elsewhere.example.net/x"})
        return httpx.Response(200, content=b"ok")

    return net.safe_client(
        "manual", hosts=["cms.example.org"], transport=httpx.MockTransport(handler)
    )


def test_check_links_reports_dead_and_off_host_links_only() -> None:
    seen: list[str] = []
    lines = check_links([GONE, LIVE, LIVE, MOVED, "http://cms.example.org/plain"], _client(seen))
    # one GET per distinct https URL; http is never fetched
    assert sorted(seen) == sorted(f"GET {u}" for u in (GONE, LIVE, MOVED))
    assert lines[-1] == "Links (advisory): 3 checked, 2 problems."
    assert any(f"HTTP 404: {GONE}" in x and "without '/download'" in x for x in lines)
    assert any("FetchBlocked" in x and MOVED in x for x in lines)
    assert not any(LIVE + " " in x or x.endswith(LIVE) for x in lines[:-1])


def test_check_links_is_off_by_default() -> None:
    from ev_pipeline.cli import build_parser

    args = build_parser().parse_args(["manual", "check"])
    assert args.check_links is False
    assert build_parser().parse_args(["manual", "check", "--check-links"]).check_links is True


def test_no_manual_fact_cites_the_dead_audi_download_url() -> None:
    """A-38 N5: the audi-mediacenter.com `/download` press-release URL returned HTTP 404."""
    load = load_manual_dir(REPO_DATA, date(2026, 12, 1), load_registry(REPO_DATA / "sources.yaml"))
    urls = {str(mf.fact.source.url) for mf in load.facts}
    assert not any("audi-mediacenter.com/en/press-releases/" in u for u in urls)


def test_ioniq_6_gen1_boot_is_cited_for_every_variant() -> None:
    """A-38 M1: boot_l was the gen1's one unknown must-have (Decision 096 exception)."""
    load = load_manual_dir(REPO_DATA, date(2026, 12, 1), load_registry(REPO_DATA / "sources.yaml"))
    boot = {
        mf.fact.subject_id.root: mf.fact.value
        for mf in load.facts
        if mf.fact.field.value == "boot_l"
        and mf.fact.subject_id.root.startswith("hyundai-ioniq-6-gen1-")
    }
    assert boot == {
        "hyundai-ioniq-6-gen1-53kwh-rwd": 401,
        "hyundai-ioniq-6-gen1-77kwh-rwd": 401,
        "hyundai-ioniq-6-gen1-77kwh-awd": 401,
    }


def test_photo_tool_reads_pages_with_the_balanced_parser() -> None:
    """T-187 review nit: data/images/tools/check_templates.py used shallow regexes (a commented-out
    PD template counted, a failed FlickreviewR and <nowiki> were misread). It now reuses the
    pipeline's balanced parser (#293)."""
    import importlib.util

    tool = REPO_DATA / "images" / "tools" / "check_templates.py"
    spec = importlib.util.spec_from_file_location("check_templates", tool)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    page = mod.templates_on_page
    assert page("{{Information|permission={{cc-zero}}}}<!-- {{PD-self}} -->") == (["cc-zero"], [])
    assert page("{{self|cc-zero}}{{FlickreviewR|status=failed}}") == (
        ["self|cc-zero"],
        ["flickreviewr"],
    )
    assert page("{{PD-old-100}}<nowiki>{{delete}}</nowiki>") == (["PD-old-100"], [])
    assert page("{{Information|description={{en|1=x {{delete|reason=y}}}}}}{{PD-author|Z}}") == (
        ["PD-author|Z"],
        ["delete"],
    )
    # CC BY templates on the page are not CC0 / PD picks
    assert page("{{self|cc-by-sa-4.0}}") == ([], [])
