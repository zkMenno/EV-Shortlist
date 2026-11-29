# Release QA, release 6

Overall: **review** (fail = blocked; review = published, items to check). Details in qa.json.

| Check | Blocking | Status | Summary |
|---|---|---|---|
| Provenance completeness | yes | pass | 10120 values checked; 0 problem(s) |
| Licence gate re-check | yes | pass | 165 sources, 70371 facts; 0 problem(s) |
| Diff vs previous release | no | pass | vs release 5: 419 -> 419 variants, +0 / -0; 0 flag(s) |
| Outliers and impossible values | no | flag | 0 impossible value(s), 178 outside P1-P99 (reference: release 5) |
| Coverage of the top-40 used models | no | info | 40 models; 2+ agreeing sources on every headline field: 0 (0%, target 80% before launch) |
| New sections (T-059) | no | flag | EPA 179 rows (0 with a 2nd EPA source via fueleconomy); years 10/12 generations corroborated; known issues 232 cohorts; charging stats 3810 rows |
| Plausibility gate (A-35 B4) | no | flag | 4 issue(s) withheld from the rows (in conflicts.csv), 39 to review |
| Car photos: licence, file-page template, credit, stored files (Decisions 081, 083) | yes | pass | 119 photo(s) ok |
| One source id = one name and URL (T-139) | yes | pass | 165 sources, 434 cited facts each on their own citation |
| Release diff vs previous release (T-123) | yes | pass | vs release 5: 0 blocking, 1952 approved, 7290 review |
| Used price coverage of the top 30 generations (T-173) | yes | pass | all countries at or above 80% (NL 30/30, BE 30/30, DE 30/30, FR 30/30, ES 30/30, IT 30/30, UK 30/30) |
| Top 30 generations: variants missing hero figures (T-178) | no | info | real_range_km 1/107 missing, dc_km_per_20min 2/107 missing, boot_l 3/107 missing; report only |
| Back-test (real range) | no | skipped | no real condition-tagged tests from licence-cleared sources yet (the measured-test sources are still waiting for permission); harness tested on fixtures only |

## Plausibility (first 10 each)

- withheld: byd-atto-3-gen1-60kwh: WLTP 510 km / 60.5 kWh = 8.43 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: hyundai-kona-electric-sx2-long-range: WLTP 484 km / 58 kWh = 8.34 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: hyundai-kona-electric-sx2-standard-range: WLTP 305 km / 36.5 kWh = 8.36 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: tesla-model-s-facelift-raven-long-range: dc_km_per_20min 167.6 = 1.47x the generation + pack median 113.7 (3 variants) > 1.3x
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

## Profile fields (winter range, real range, DC km in 20 min)

Report only. Ratios compare the catalogue figure with the calibrated consumption matrix (1.0 = same). The winter temperature step is unvalidated (needs winter road tests, Q-059).

- **Winter range** (matrix, t1): 380 of 419 variants; 20 °C consumption out of sample: 6.93 % median abs error (n 178); the temperature step is not validated.
- **Real range** (catalogue): 385 variants; vs EPA: 7.09 % median abs error (n 105); vs matrix mild range: median 1.108 (P10 1.024, P90 1.208), 209 of 380 differ by more than 10 %.
- **DC km in 20 min** (catalogue): 357 variants; curves default 283, estimated 60, None 14; its motorway consumption vs the matrix: median 0.956 (P10 0.912, P90 1.04), 53 of 354 differ by more than 10 %. No licence-clean charging test yet.
- **WLTP consumption**: 385 variants; EPA in sample 6.47 % median abs error (n 178), out of sample 6.93 % median abs error (n 178); our estimate (net kWh / WLTP x charging losses) vs official WLTP: 3.0 % median abs error (n 263).

## Popularity back-test (T-155, report only)

Spearman 0.952 over 87 generations (previous release 0.952); median rank move 4.0; top 10 overlap 9/10, top 20 16/20.

## Release diff 5 -> 6 (T-123)

Status **pass**: 0 blocking, 1952 approved, 0 retired, 7290 review. Full list: `data/review/release_diff.csv`.

| file | added | changed | charging | cleared | file_removed | filled | removed | source_lost |
|---|---|---|---|---|---|---|---|---|
| catalogue.json:generations |  | 269 |  |  |  |  |  |  |
| catalogue.json:rows |  | 7 |  | 2300 |  | 2479 |  |  |
| consumption_matrix.json:variants | 5 |  |  |  |  |  |  |  |
| shortlist_scores.json:variants |  | 2252 |  |  |  | 274 |  |  |
| used_prices.json:variants |  | 1656 |  |  |  |  |  |  |

Biggest moves:
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver+kerbside.rural.score: 52.3 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver+kerbside.score: 52.7 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver+kerbside.urban.score: 52.6 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver.rural.score: 50 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver.score: 50 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.daily-driver.urban.score: 50 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.road-tripper+kerbside.rural.score: 56.4 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.road-tripper+kerbside.score: 56.7 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.road-tripper+kerbside.urban.score: 56.7 -> 0 (-100.0 %)
- shortlist_scores.json dacia-spring-gen1-facelift-65 scores.road-tripper.rural.score: 54 -> 0 (-100.0 %)
