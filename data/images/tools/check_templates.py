"""Read the licence template of each CC0 / PD pick from its Commons file page (Decision 083).

Decision 083: check the template on the file page itself (wikitext via action=raw), never a
category or a mirror. Writes licence_templates.json; build_photos.py refuses a CC0 / PD pick whose
template is missing or not in ALLOWED_TEMPLATES.

Usage: uv run --project pipeline python data/images/tools/check_templates.py  (network; ~2 s/file)

T-181 (T-187 review nit): the page is read with the pipeline's balanced `{{...}}` parser
(ev_pipeline.images.store, #293), not shallow regexes, so nested templates, failed Flickr /
licence reviews and commented-out or <nowiki> templates are judged the same way as at release
time. `allowed` stays stdlib-only: build_photos.py imports it offline with `python3 -I`.
"""

import json
import re
import subprocess
import time
import urllib.parse
from datetime import date
from pathlib import Path

HERE = Path(__file__).parent
UA = "EVShortlistResearch/0.1 (https://github.com/zkMenno/EV-Shortlist)"

# Worldwide public domain or CC0 only. Country-only PD (PD-US*, PD-USGov*), PD-textlogo: refused.
ALLOWED_TEMPLATES = {
    "cc-zero",
    "self|cc-zero",
    "pd-self",
    "self|pd-self",
    "pd-author",
    "pd-old",
    "pd-old-70",
    "pd-old-100",
}
REFUSED = re.compile(r"^(pd-us|pd-usgov|pd-textlogo|pd-ineligible)", re.I)
CC0_OR_PD = re.compile(r"^(?:self\|)?(?:cc-zero|pd-)", re.I)


def norm(t: str) -> str:
    return re.sub(r"\s+", "", t).lower()


def allowed(template: str) -> bool:
    t = norm(template)
    return t in ALLOWED_TEMPLATES and not REFUSED.match(t.removeprefix("self|"))


def templates_on_page(raw: str) -> tuple[list[str], list[str]]:
    """(CC0 / PD licence templates in page order, warning templates) of a file page's wikitext."""
    from ev_pipeline.images.store import licence_templates, warning_templates

    return [t for t in licence_templates(raw) if CC0_OR_PD.match(t)], warning_templates(raw)


def read_page(title: str) -> str:
    q = urllib.parse.urlencode({"title": title, "action": "raw"})
    url = f"https://commons.wikimedia.org/w/index.php?{q}"
    out = subprocess.run(["curl", "-sS", "-m", "30", "-A", UA, url], capture_output=True, text=True)
    return out.stdout


def main() -> None:
    picks = json.loads((HERE / "picked.json").read_text())
    titles = [p["title"] for p in picks.values() if p["lic"].strip() in ("CC0", "Public domain")]
    result = {}
    for title in titles:
        raw = read_page(title)
        found, warnings = templates_on_page(raw)
        result[title] = {
            "page_template": found[0] if found else None,
            "all_licence_templates": found,
            "warning_templates": warnings,
            "method": "file page wikitext (action=raw)",
            "checked_at": date.today().isoformat(),
        }
        ok = found and allowed(found[0]) and not result[title]["warning_templates"]
        print(("OK  " if ok else "BAD ") + title, found, result[title]["warning_templates"])
        time.sleep(2)
    text = json.dumps(result, indent=1, ensure_ascii=False) + "\n"
    (HERE / "licence_templates.json").write_text(text)


if __name__ == "__main__":
    main()
