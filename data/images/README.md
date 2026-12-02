# data/images

Car photos: one per generation (Decision 081, T-133). Owner: WS3. WS1 downloads and stores the files (T-134); WS2 shows them with the credit line (T-135).

| File | What |
|---|---|
| `press-terms.yaml` | Per maker: press/media terms URL, date checked, short quote, verdict (allowed / not_allowed / unclear) |
| `photos.yaml` | Per generation: chosen photo, page URL, file URL, licence (SPDX-style), author, credit line, retrieval date (T-134 contract) |
| `tools/` | How the Commons photos were found: search, rules, contact sheets, choices |

## Coverage (2026-12-02, T-192 / Decision 100)

| | Generations | Share |
|---|---|---|
| Seed generations (all, 35 makes) | 122 | 100 % |
| With a photo | **120** | **98 %** |
| from maker press (`editorial-press`, top popular EVs) | **38** | **31 %** |
| from Wikimedia Commons (long tail) | **82** | **67 %** |
| Missing | 2 | `volvo-ex50-gen1`, `xpeng-l05-gen1` (not on sale yet; no photo) |

## How the OEM pressroom photos were chosen (T-192, Decision 100)

1. For the top popular European EVs in `config/popularity.yaml`, we sourced clean official 3/4 exterior studio or press shots directly from OEM pressrooms and official brand media kits (`source: press`, `licence: editorial-press`, `site_only: true`, `usage_scope: website-editorial-only`, credit `© <Brand> Press`).
2. Every candidate was downloaded with the pipeline's `USER_AGENT` and visually inspected on contact sheets to reject stage/event photos, billboards, badges, crops, or wrong generations.
3. Existing verified Wikimedia Commons photos remain untouched for the long tail.

## How the Commons photos were chosen

1. Search Commons file titles per generation (`tools/queries.json`, through the Wikidata Query Service MWAPI bridge, because the Commons API itself rate-limits our egress).
2. Rules (`tools/pick.py`): licence CC BY, CC BY-SA, CC0 or public domain (Decisions 081, 083); a CC0 or public-domain pick needs its licence template read from the file page wikitext (`tools/check_templates.py`, `action=raw`; never a category or mirror) and recorded in `tools/licence_templates.json`. `build_photos.py` stops unless the template is in the allowed set (`cc-zero`, `self|cc-zero`, `PD-self`, `PD-author`, `PD-old-100`) and the page has no deletion, copyvio, personality-rights or FoP template; country-only PD (`PD-US*`, `PD-USGov*`), `PD-textlogo` and `PD-ineligible` are refused; at least 1,600 px wide, landscape; no interiors, rear views, details, concepts, prototypes, race cars; a leading model year must fall inside the generation's years; photo dates before the generation started are rejected; per-generation hints and exclusions separate pre-facelift and facelift (e.g. EV6, Ioniq 5, Kona) and catch traps (XC40 Recharge T5 is a plug-in hybrid; "Honda e" vs e:Ny1).
3. A person (agent) looked at every pick on contact sheets (`tools/sheet.py`) and replaced 13 weak picks with a better candidate. `tools/choices.json` pins every pick by file title (not by rank), so a re-run never swaps a checked photo silently. 2026-11-18 (Decision 083): 4 picks moved to CC0 / PD photos after a look (Leaf gen 3, Renault 5, Peugeot e-308, Kia e-Soul); `xpeng-l05-gen1` stays without a photo (the only candidate, 'XPeng Mona L05 MY2027', may not be the same car).
4. `tools/build_photos.py` writes `photos.yaml`. Credit format: `<author>, <licence>, via Wikimedia Commons` (Commons' own attribution style).

Rebuild offline: `python3 -I data/images/tools/build_photos.py` uses the committed `tools/picked.json` (the chosen candidate per generation). Full re-run (network): `batch.py tools/queries.json` (≈1 query batch per minute), `pick.py`, look at the sheets, edit `choices.json` (file titles; every generation needs a pin or `none`), `check_templates.py`, `build_photos.py`. Credit for CC0 / PD: the author's name if Commons gives one, else 'Wikimedia Commons'.

## Rules

- Never hotlink: WS1 downloads `file_url` once into our storage (T-134). Nothing here is downloaded into git (data rule 4).
- **Hard licence separation (Data rule 3, Decision 100):** `editorial-press` OEM photos (`site_only: true`, `usage_scope: website-editorial-only`) and CC BY-SA photos are strictly excluded from the CC BY 4.0 open-data download (`open/`), enforced by a blocking QA check and unit tests.
- Official OEM pressroom photos carry `licence: editorial-press`, `make_id`, `source_url`, `retrieved_at`, and credit `© <Brand> Press` (Decision 100). All other `press` licences still require `press-terms.yaml` `verdict: allowed`.
