# Release QA, release 8

Overall: **review** (fail = blocked; review = published, items to check). Details in qa.json.

| Check | Blocking | Status | Summary |
|---|---|---|---|
| Provenance completeness | yes | pass | 10192 values checked; 0 problem(s) |
| Licence gate re-check | yes | pass | 182 sources, 70482 facts; 0 problem(s) |
| Diff vs previous release | no | pass | vs release 7: 419 -> 419 variants, +0 / -0; 0 flag(s) |
| Outliers and impossible values | no | flag | 0 impossible value(s), 180 outside P1-P99 (reference: release 7) |
| Coverage of the top-40 used models | no | info | 40 models; 2+ agreeing sources on every headline field: 0 (0%, target 80% before launch) |
| New sections (T-059) | no | flag | EPA 180 rows (0 with a 2nd EPA source via fueleconomy); years 10/12 generations corroborated; known issues 232 cohorts; charging stats 3810 rows |
| Plausibility gate (A-35 B4) | no | flag | 0 issue(s) withheld from the rows (in conflicts.csv), 43 to review |
| Car photos: licence, file-page template, credit, stored files (Decisions 081, 083) | yes | pass | 119 photo(s) ok |
| One source id = one name and URL (T-139) | yes | pass | 182 sources, 512 cited facts each on their own citation |
| Release diff vs previous release (T-123) | yes | pass | vs release 7: 0 blocking, 1757 approved, 17715 review |
| Used price coverage of the top 30 generations (T-173) | yes | pass | all countries at or above 80% (NL 30/30, BE 30/30, DE 30/30, FR 30/30, ES 30/30, IT 30/30, UK 30/30) |
| Top 30 generations: variants missing hero figures (T-178) | no | info | real_range_km 0/107 missing, dc_km_per_20min 0/107 missing, boot_l 0/107 missing; report only |
| Source cache fallback | no | flag | 1 source(s) fell back to cached data: eea |
| Back-test (real range) | no | skipped | no real condition-tagged tests from licence-cleared sources yet (the measured-test sources are still waiting for permission); harness tested on fixtures only |

## Plausibility (first 10 each)

- review: bmw-i3-i01-120ah: WLTP 310 km / 37.9 kWh = 8.18 km/kWh > 8
- review: bmw-i3-i01-i3s-94ah: WLTP 245 km / 27.2 kWh = 9.01 km/kWh > 8
- review: byd-atto-3-gen1-60kwh: dc_km_per_20min 95.1 = 1.31x the generation median 72.55 (4 variants) > 1.3x
- review: byd-sealion-7-gen1-excellence-awd: dc_km_per_20min 181.5 = 1.39x the generation median 130.3 (3 variants) > 1.3x
- review: citroen-e-c3-gen1-electric-200: WLTP 232 km / 26 kWh = 8.92 km/kWh > 8
- review: citroen-e-c4-c41-54kwh: WLTP 418 km / 50.8 kWh = 8.23 km/kWh > 8
- review: dacia-spring-gen1-essential: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-comfort: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-extreme: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-facelift-65: WLTP 225 km / 26.8 kWh = 8.40 km/kWh > 8

## Source cache fallback

- eea (failed): fetch failed; restored 5025 cached records from release 7

## Profile fields (winter range, real range, DC km in 20 min)

Report only. Ratios compare the catalogue figure with the calibrated consumption matrix (1.0 = same). The winter temperature step is unvalidated (needs winter road tests, Q-059).

- **Winter range** (matrix, t1): 387 of 419 variants; 20 °C consumption out of sample: 7.48 % median abs error (n 174); the temperature step is not validated.
- **Real range** (catalogue): 390 variants; vs EPA: 7.07 % median abs error (n 108); vs matrix mild range: median 1.108 (P10 1.024, P90 1.208), 215 of 387 differ by more than 10 %.
- **DC km in 20 min** (catalogue): 363 variants; curves default 282, estimated 61, None 20; its motorway consumption vs the matrix: median 0.955 (P10 0.907, P90 1.04), 58 of 363 differ by more than 10 %. No licence-clean charging test yet.
- **WLTP consumption**: 389 variants; EPA in sample 6.84 % median abs error (n 174), out of sample 7.48 % median abs error (n 174); our estimate (net kWh / WLTP x charging losses) vs official WLTP: 2.9 % median abs error (n 271).

## Popularity back-test (T-155, report only)

Spearman 0.952 over 87 generations (previous release 0.952); median rank move 4.0; top 10 overlap 9/10, top 20 16/20.

## Release diff 7 -> 8 (T-123)

Status **pass**: 0 blocking, 1757 approved, 0 retired, 17715 review. Full list: `data/review/release_diff.csv`.

| file | added | changed | charging | cleared | file_removed | filled | removed | source_lost |
|---|---|---|---|---|---|---|---|---|
| catalogue.json:generations |  | 414 |  |  |  |  |  |  |
| catalogue.json:rows |  | 340 |  | 2337 |  | 2362 |  |  |
| consumption_matrix.json:variants |  | 330 |  | 1890 |  | 4320 |  |  |
| shortlist_scores.json:variants |  | 1793 |  |  |  | 54 |  |  |
| towns/it.json:towns |  | 1 |  |  |  |  |  |  |
| used_prices.json:variants |  | 5554 |  | 34 |  | 42 | 1 |  |

Biggest moves:
- shortlist_scores.json hyundai-ioniq-6-gen1-53kwh-rwd factors.road-tripper.winter-range: 0 -> 0.02 (new)
- shortlist_scores.json hyundai-ioniq-6-gen1-long-range factors.daily-driver.efficiency: 0 -> 0.06 (new)
- shortlist_scores.json hyundai-ioniq-6-gen1-standard-range factors.road-tripper.winter-range: 0 -> 0.106 (new)
- shortlist_scores.json renault-5-e-tech-gen1-110-kw factors.daily-driver.efficiency: 0 -> 0.052 (new)
- shortlist_scores.json renault-5-e-tech-gen1-base factors.daily-driver.efficiency: 0 -> 0.052 (new)
- towns/it.json geonames:3177144 elevation_m: -3 -> 5 (+266.7 %)
- shortlist_scores.json renault-5-e-tech-gen1-40-kwh factors.daily-driver.efficiency: 0.044 -> 0.138 (+213.6 %)
- shortlist_scores.json nio-et7-gen1-base scores.road-tripper+kerbside.rural.score: 8.9 -> 24.9 (+179.8 %)
- shortlist_scores.json nio-et7-gen1-base scores.road-tripper.rural.score: 11.9 -> 27.9 (+134.4 %)
- shortlist_scores.json maserati-grecale-folgore-gen1-base scores.road-tripper.rural.score: 12.4 -> 28.4 (+129.0 %)
