# Release QA, release 9

Overall: **review** (fail = blocked; review = published, items to check). Details in qa.json.

| Check | Blocking | Status | Summary |
|---|---|---|---|
| Provenance completeness | yes | pass | 10246 values checked; 0 problem(s) |
| Licence gate re-check | yes | pass | 202 sources, 70572 facts; 0 problem(s) |
| Diff vs previous release | no | pass | vs release 8: 419 -> 419 variants, +0 / -0; 0 flag(s) |
| Outliers and impossible values | no | flag | 0 impossible value(s), 183 outside P1-P99 (reference: release 8) |
| Coverage of the top-40 used models | no | info | 40 models; 2+ agreeing sources on every headline field: 0 (0%, target 80% before launch) |
| New sections (T-059) | no | flag | EPA 180 rows (0 with a 2nd EPA source via fueleconomy); years 10/12 generations corroborated; known issues 232 cohorts; charging stats 3810 rows |
| Plausibility gate (A-35 B4) | no | flag | 0 issue(s) withheld from the rows (in conflicts.csv), 41 to review |
| Car photos: licence, file-page template, credit, stored files (Decisions 081, 083, 100) | yes | pass | 119 photo(s) ok |
| One source id = one name and URL (T-139) | yes | pass | 202 sources, 558 cited facts each on their own citation |
| Release diff vs previous release (T-123) | yes | pass | vs release 8: 0 blocking, 283 approved, 12016 review |
| Used price coverage of the top 30 generations (T-173) | yes | pass | all countries at or above 80% (NL 30/30, BE 30/30, DE 30/30, FR 30/30, ES 30/30, IT 30/30, UK 30/30) |
| Top 30 generations: variants missing hero figures (T-178) | no | info | real_range_km 0/107 missing, dc_km_per_20min 0/107 missing, boot_l 0/107 missing; report only |
| Source cache fallback | no | flag | 1 source(s) fell back to cached data: eea |
| Open data CC BY 4.0 separation (Data rule 3, Decision 100) | yes | pass | 0 editorial-press/photo leaks in open/ |
| Back-test (real range) | no | skipped | no real condition-tagged tests from licence-cleared sources yet (the measured-test sources are still waiting for permission); harness tested on fixtures only |

## Plausibility (first 10 each)

- review: bmw-i3-i01-120ah: WLTP 310 km / 37.9 kWh = 8.18 km/kWh > 8
- review: bmw-i3-i01-i3s-94ah: WLTP 245 km / 27.2 kWh = 9.01 km/kWh > 8
- review: byd-sealion-7-gen1-excellence-awd: dc_km_per_20min 181.5 = 1.39x the generation median 130.3 (3 variants) > 1.3x
- review: citroen-e-c3-gen1-electric-200: WLTP 232 km / 26 kWh = 8.92 km/kWh > 8
- review: citroen-e-c4-c41-54kwh: WLTP 418 km / 50.8 kWh = 8.23 km/kWh > 8
- review: dacia-spring-gen1-essential: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-comfort: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-extreme: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-facelift-65: WLTP 225 km / 26.8 kWh = 8.40 km/kWh > 8
- review: fiat-500e-332-24kwh: WLTP 190 km / 21.3 kWh = 8.92 km/kWh > 8

## Source cache fallback

- eea (failed): fetch failed; restored 5025 cached records from release 8

## Profile fields (winter range, real range, DC km in 20 min)

Report only. Ratios compare the catalogue figure with the calibrated consumption matrix (1.0 = same). The winter temperature step is unvalidated (needs winter road tests, Q-059).

- **Winter range** (matrix, t1): 389 of 419 variants; 20 °C consumption out of sample: 7.48 % median abs error (n 174); the temperature step is not validated.
- **Real range** (catalogue): 392 variants; vs EPA: 7.09 % median abs error (n 109); vs matrix mild range: median 1.107 (P10 1.025, P90 1.207), 213 of 389 differ by more than 10 %.
- **DC km in 20 min** (catalogue): 366 variants; curves default 284, estimated 62, None 20; its motorway consumption vs the matrix: median 0.955 (P10 0.903, P90 1.037), 58 of 366 differ by more than 10 %. No licence-clean charging test yet.
- **WLTP consumption**: 391 variants; EPA in sample 6.84 % median abs error (n 174), out of sample 7.48 % median abs error (n 174); our estimate (net kWh / WLTP x charging losses) vs official WLTP: 3.0 % median abs error (n 271).

## Popularity back-test (T-155, report only)

Spearman 0.952 over 87 generations (previous release 0.952); median rank move 4.0; top 10 overlap 9/10, top 20 16/20.

## Release diff 8 -> 9 (T-123)

Status **pass**: 0 blocking, 283 approved, 0 retired, 12016 review. Full list: `data/review/release_diff.csv`.

| file | added | changed | charging | cleared | file_removed | filled | removed | source_lost |
|---|---|---|---|---|---|---|---|---|
| catalogue.json:generations |  | 849 |  | 134 |  | 38 |  |  |
| catalogue.json:rows |  | 359 |  | 2335 |  | 2545 |  |  |
| consumption_matrix.json:variants | 2 | 175 |  |  |  |  |  |  |
| shortlist_scores.json:variants |  | 1147 |  |  |  | 143 |  |  |
| towns/be.json:towns |  | 4 |  |  |  | 2 |  |  |
| used_prices.json:variants |  | 4566 |  |  |  |  |  |  |

Biggest moves:
- shortlist_scores.json byd-atto-3-gen1-60kwh factors.road-tripper.ac-speed: 0 -> 0.267 (new)
- shortlist_scores.json byd-atto-3-gen1-standard-range-extended-range factors.road-tripper.ac-speed: 0 -> 0.267 (new)
- shortlist_scores.json renault-megane-e-tech-gen1-ev40 factors.daily-driver.winter-range: 0 -> 0.053 (new)
- shortlist_scores.json renault-scenic-e-tech-gen1-60-kwh factors.road-tripper.winter-range: 0 -> 0.125 (new)
- catalogue.json nissan-leaf-ze1 image.files[2].bytes: 71458 -> 249546 (+249.2 %)
- catalogue.json volvo-ex30-gen1 image.files[2].bytes: 86544 -> 248046 (+186.6 %)
- catalogue.json nissan-leaf-ze1 image.files[1].bytes: 27984 -> 68614 (+145.2 %)
- shortlist_scores.json hyundai-ioniq-6-gen1-standard-range factors.road-tripper.winter-range: 0.106 -> 0.249 (+134.9 %)
- shortlist_scores.json byd-atto-3-gen1-60kwh factors.daily-driver.ac-speed: 0.452 -> 1 (+121.2 %)
- shortlist_scores.json byd-atto-3-gen1-60kwh factors.runabout.ac-speed: 0.452 -> 1 (+121.2 %)
