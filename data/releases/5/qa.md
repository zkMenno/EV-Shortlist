# Release QA, release 5

Overall: **review** (fail = blocked; review = published, items to check). Details in qa.json.

| Check | Blocking | Status | Summary |
|---|---|---|---|
| Provenance completeness | yes | pass | 9975 values checked; 0 problem(s) |
| Licence gate re-check | yes | pass | 134 sources, 70244 facts; 0 problem(s) |
| Diff vs previous release | no | pass | vs release 4: 419 -> 419 variants, +0 / -0; 0 flag(s) |
| Outliers and impossible values | no | flag | 0 impossible value(s), 175 outside P1-P99 (reference: release 4) |
| Coverage of the top-40 used models | no | info | 40 models; 2+ agreeing sources on every headline field: 0 (0%, target 80% before launch) |
| New sections (T-059) | no | flag | EPA 179 rows (0 with a 2nd EPA source via fueleconomy); years 10/12 generations corroborated; known issues 232 cohorts; charging stats 3810 rows |
| Plausibility gate (A-35 B4) | no | flag | 5 issue(s) withheld from the rows (in conflicts.csv), 38 to review |
| Car photos: licence, file-page template, credit, stored files (Decisions 081, 083) | yes | pass | 119 photo(s) ok |
| One source id = one name and URL (T-139) | yes | pass | 134 sources, 352 cited facts each on their own citation |
| Release diff vs previous release (T-123) | yes | pass | vs release 4: 0 blocking, 0 approved, 28350 review |
| Used price coverage of the top 30 generations (T-173) | yes | pass | all countries at or above 80% (NL 30/30, BE 30/30, DE 30/30, FR 30/30, ES 30/30, IT 30/30, UK 30/30) |
| Back-test (real range) | no | skipped | no real condition-tagged tests from licence-cleared sources yet (the measured-test sources are still waiting for permission); harness tested on fixtures only |

## Plausibility (first 10 each)

- withheld: byd-atto-3-gen1-60kwh: WLTP 510 km / 60.5 kWh = 8.43 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: hyundai-kona-electric-sx2-long-range: WLTP 484 km / 58 kWh = 8.34 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: hyundai-kona-electric-sx2-standard-range: WLTP 305 km / 36.5 kWh = 8.36 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: skoda-enyaq-gen1-85: WLTP 752 km / 77 kWh = 9.77 km/kWh > 8 (withheld above 8.2 for body suv)
- withheld: tesla-model-s-facelift-raven-long-range: dc_km_per_20min 167.6 = 1.47x the generation + pack median 113.7 (3 variants) > 1.3x
- review: bmw-i3-i01-120ah: WLTP 310 km / 37.9 kWh = 8.18 km/kWh > 8
- review: bmw-i3-i01-i3s-94ah: WLTP 245 km / 27.2 kWh = 9.01 km/kWh > 8
- review: byd-sealion-7-gen1-excellence-awd: dc_km_per_20min 181.5 = 1.39x the generation median 130.3 (3 variants) > 1.3x
- review: citroen-e-c3-gen1-electric-200: WLTP 232 km / 26 kWh = 8.92 km/kWh > 8
- review: citroen-e-c4-c41-54kwh: WLTP 418 km / 50.8 kWh = 8.23 km/kWh > 8
- review: dacia-spring-gen1-essential: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-comfort: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: dacia-spring-gen1-essential-extreme: WLTP 230 km / 26.8 kWh = 8.58 km/kWh > 8
- review: fiat-500e-332-24kwh: WLTP 190 km / 21.3 kWh = 8.92 km/kWh > 8
- review: fiat-500e-332-42kwh: WLTP 337 km / 37.3 kWh = 9.03 km/kWh > 8

## Profile fields (winter range, real range, DC km in 20 min)

Report only. Ratios compare the catalogue figure with the calibrated consumption matrix (1.0 = same). The winter temperature step is unvalidated (needs winter road tests, Q-059).

- **Winter range** (matrix, t1): 375 of 419 variants; 20 °C consumption out of sample: 7.0 % median abs error (n 176); the temperature step is not validated.
- **Real range** (catalogue): 380 variants; vs EPA: 7.18 % median abs error (n 104); vs matrix mild range: median 1.106 (P10 1.02, P90 1.207), 204 of 375 differ by more than 10 %.
- **DC km in 20 min** (catalogue): 342 variants; curves default 276, estimated 60, None 6; its motorway consumption vs the matrix: median 0.956 (P10 0.922, P90 1.053), 49 of 338 differ by more than 10 %. No licence-clean charging test yet.
- **WLTP consumption**: 381 variants; EPA in sample 6.47 % median abs error (n 176), out of sample 7.0 % median abs error (n 176); our estimate (net kWh / WLTP x charging losses) vs official WLTP: 3.0 % median abs error (n 257).

## Popularity back-test (T-155, report only)

Spearman 0.952 over 87 generations (previous release 0.952); median rank move 4.0; top 10 overlap 9/10, top 20 16/20.

## Release diff 4 -> 5 (T-123)

Status **pass**: 0 blocking, 0 approved, 0 retired, 28350 review. Full list: `data/review/release_diff.csv`.

| file | added | changed | charging | cleared | file_removed | filled | removed | source_lost |
|---|---|---|---|---|---|---|---|---|
| catalogue.json:generations |  | 439 |  |  |  |  |  |  |
| catalogue.json:rows |  | 330 |  | 2300 |  | 2336 |  |  |
| shortlist_scores.json:variants |  | 8 |  |  |  |  |  |  |
| towns/de.json:towns | 5 |  |  |  |  |  |  |  |
| towns/fr.json:towns |  | 1 |  |  |  |  |  |  |
| used_prices.json:variants | 4 | 1311 |  |  |  | 21616 |  |  |

Biggest moves:
- catalogue.json renault-5-e-tech-gen1-base price_new.NL.amount: 26895 -> 28995 (+7.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.BE[2025].list_price: 63200 -> 58900 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.ES[2025].list_price: 63200 -> 58900 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.NL[2025].list_price: 63200 -> 58900 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.IT[2025].median: 48600 -> 45300 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.IT[2025].p75: 54500 -> 50800 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.DE[2025].p75: 53100 -> 49500 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.IT[2025].p25: 42800 -> 39900 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.DE[2025].median: 47400 -> 44200 (-6.8 %)
- used_prices.json volkswagen-id-buzz-gen1-pro bands.IT[2025].list_price: 63700 -> 59400 (-6.8 %)
