# Coverage, release 8

419 variants. Share of variants per field (count in brackets). 'estimate only' = our model or ratio, no source; derived values count by their weakest input.

| Field | 2+ agreeing sources | 1 source | estimate only | missing |
|---|---|---|---|---|
| battery_kwh_net | 18% (77) | 77% (321) | 4% (18) | 1% (3) |
| wltp_range_km | 24% (100) | 62% (261) | 0% (0) | 14% (58) |
| epa_range_km | 0% (0) | 43% (180) | 0% (0) | 57% (239) |
| consumption_kwh_100km | 2% (9) | 63% (264) | 28% (116) | 7% (30) |
| ac_kw | 26% (110) | 68% (287) | 0% (0) | 5% (22) |
| ac_kw_optional | 0% (0) | 0% (0) | 0% (0) | 100% (419) |
| dc_peak_kw | 20% (82) | 68% (284) | 0% (0) | 13% (53) |
| dc_avg_10_80_kw | 0% (0) | 4% (18) | 87% (366) | 8% (35) |
| ac_km_per_h | 2% (7) | 59% (249) | 27% (114) | 12% (49) |
| dc_km_per_10min | 0% (0) | 0% (0) | 87% (363) | 13% (56) |
| real_range_km | 0% (0) | 0% (0) | 93% (390) | 7% (29) |
| real_range_winter_km | 0% (0) | 0% (0) | 92% (387) | 8% (32) |
| power_kw | 0% (0) | 95% (398) | 0% (0) | 5% (21) |
| accel_0_100_s | 0% (0) | 64% (268) | 0% (0) | 36% (151) |
| boot_l | 0% (0) | 53% (224) | 0% (0) | 47% (195) |
| length_mm | 21% (88) | 73% (304) | 0% (0) | 6% (27) |
| weight_kg | 1% (6) | 58% (242) | 0% (0) | 41% (171) |
| towing_kg | 0% (0) | 18% (77) | 0% (0) | 82% (342) |
| seats | 30% (125) | 70% (292) | 0% (0) | 0% (2) |
| registered_count_nl | 0% (0) | 98% (412) | 0% (0) | 2% (7) |
| dc_minutes_10_80 | 0% (0) | 6% (24) | 86% (362) | 8% (33) |
| dc_km_per_20min | 0% (0) | 0% (0) | 87% (363) | 13% (56) |
| dc_peak_held_min | 0% (0) | 0% (0) | 86% (362) | 14% (57) |
| consumption_motorway_kwh_100km | 0% (0) | 0% (0) | 93% (389) | 7% (30) |
| voltage_nominal_v | 0% (0) | 16% (69) | 0% (0) | 84% (350) |
| voltage_max_v | 0% (0) | 0% (0) | 0% (0) | 100% (419) |
| charger_400v_kw | 0% (0) | 5% (22) | 0% (0) | 95% (397) |

## Battery pack and platform links

Per row: linked in data/seed/variant_links.yaml, linked by rule (same generation; for packs, usable kWh fits exactly one of the generation's packs), or missing.

| Link | variant_links.yaml | rule | missing |
|---|---|---|---|
| battery_pack_id | 46% (192) | 10% (41) | 44% (186) |
| platform_id | 51% (212) | 9% (36) | 41% (171) |

Rows missing a link (186):

- `audi-a6-e-tron-gen1-avant`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-a6-e-tron-gen1-sportback`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-e-tron-gt-gen1-quattro`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-e-tron-gt-gen1-rs`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-q6-e-tron-gen1-quattro`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-q6-e-tron-gen1-quattro-sportback`: platform: no link in this generation; pack: no pack linked in this generation
- `audi-q6-e-tron-gen1-sq6`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-i5-gen1-edrive40`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-i5-gen1-m60`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-i7-g70-m70`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-i7-g70-xdrive60`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix-gen1-m60`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix-gen1-xdrive40`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix-gen1-xdrive50`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix1-gen1-xdrive30`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix2-gen1-xdrive30`: platform: no link in this generation; pack: no pack linked in this generation
- `bmw-ix3-gen1-ix3`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-atto-3-gen1-standard-range`: pack: usable 49 kWh fits none of byd-blade-60
- `byd-atto-3-gen1-standard-range-2025`: pack: usable 49.92 kWh fits none of byd-blade-60
- `byd-dolphin-gen1-boost`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-dolphin-gen1-comfort-extended-range`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-dolphin-gen1-premium-extended-range`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-dolphin-gen1-standard`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-han-gen1-flagship`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-seal-gen1-dynamic`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-seal-gen1-performance`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-seal-gen1-premium`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-seal-gen1-standard`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-seal-gen1-standard-performance`: platform: no link in this generation; pack: no pack linked in this generation
- `byd-tang-gen1-flagship`: platform: no link in this generation; pack: no pack linked in this generation
- `cadillac-lyriq-gen1-all-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `cadillac-lyriq-gen1-rear-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `citroen-e-berlingo-gen3-base`: platform: no link in this generation; pack: no pack linked in this generation
- `citroen-e-c3-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `citroen-e-c3-gen1-electric-200`: platform: no link in this generation; pack: no pack linked in this generation
- `cupra-tavascan-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `cupra-tavascan-gen1-vz`: platform: no link in this generation; pack: no pack linked in this generation
- `ds-3-e-tense-facelift-base`: platform: no link in this generation; pack: no pack linked in this generation
- `fiat-600e-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `fiat-600e-gen1-la-prima`: platform: no link in this generation; pack: no pack linked in this generation
- `fiat-600e-gen1-red`: platform: no link in this generation; pack: no pack linked in this generation
- `ford-capri-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `ford-e-tourneo-courier-gen1-base`: pack: usable 43 kWh fits none of ford-courier-46
- `ford-explorer-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `ford-mustang-mach-e-gen1-premium`: pack: usable 82 kWh fits none of ford-mach-e-75/ford-mach-e-98
- `ford-puma-gen-e-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `genesis-gv60-gen1-advanced`: platform: no link in this generation; pack: no pack linked in this generation
- `genesis-gv60-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `genesis-gv60-gen1-performance`: platform: no link in this generation; pack: no pack linked in this generation
- `gwm-ora-03-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `hongqi-e-hs9-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `hyundai-ioniq-6-gen1-awd`: pack: usable 72.6 kWh fits none of egmp-53/egmp-77-4
- `hyundai-ioniq-6-gen1-long-range`: pack: usable 72.6 kWh fits none of egmp-53/egmp-77-4
- `hyundai-ioniq-9-gen1-long-range-awd`: platform: no link in this generation; pack: no pack linked in this generation
- `leapmotor-b10-gen1-160-kw`: platform: no link in this generation; pack: no pack linked in this generation
- `leapmotor-b10-gen1-56-2-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `leapmotor-b10-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `leapmotor-c10-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `lexus-rz-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `lexus-rz-gen1-luxury`: platform: no link in this generation; pack: no pack linked in this generation
- `lexus-rz-gen1-premium`: platform: no link in this generation; pack: no pack linked in this generation
- `lexus-ux-300e-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `lotus-eletre-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `lotus-eletre-gen1-r`: platform: no link in this generation; pack: no pack linked in this generation
- `lotus-eletre-gen1-s`: platform: no link in this generation; pack: no pack linked in this generation
- `lotus-emeya-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-air-gen1-pure`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-air-gen1-pure-grand-touring`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-air-gen1-pure-sapphire`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-air-gen1-pure-touring`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-gravity-gen1-grand-touring`: platform: no link in this generation; pack: no pack linked in this generation
- `lucid-gravity-gen1-touring`: platform: no link in this generation; pack: no pack linked in this generation
- `maserati-grecale-folgore-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-cla-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-gen1-350`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-gen1-500-4matic`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-gen1-53-amg`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-suv-gen1-500-4matic`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-suv-gen1-53-amg`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqe-suv-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-gen1-53-amg`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-gen1-580-4matic`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-suv-gen1-53-amg`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-suv-gen1-580-4matic`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqs-suv-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqv-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-eqv-gen1-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `mercedes-g-580-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mg-cyberster-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mg-im6-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `mg-s5-gen1-luxury`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-es8-gen1-100-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-es8-gen1-150-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-es8-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et5-gen1-100-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et5-gen1-150-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et5-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et7-gen1-100-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et7-gen1-150-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nio-et7-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-engage`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-engage-87-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-engage-awd-e-4orce`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-engage-awd-e-4orce-87-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-nismo`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-ariya-gen1-nismo-b9`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-micra-ev-gen6-52-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `nissan-micra-ev-gen6-base`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-3008-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-3008-gen1-dual-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-3008-gen1-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-408-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-5008-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-5008-gen1-dual-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `peugeot-e-5008-gen1-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `polestar-2-gen1-long-range-dual-motor`: pack: usable 75 kWh fits 2 packs cma-78/cma-82
- `polestar-2-gen1-long-range-single-motor`: pack: usable 75 kWh fits 2 packs cma-78/cma-82
- `polestar-2-gen1-performance-pack`: pack: usable 75 kWh fits 2 packs cma-78/cma-82
- `polestar-2-gen1-performance-pack-long-range-dual-motor`: pack: usable 75 kWh fits 2 packs cma-78/cma-82
- `polestar-3-gen1-long-range-dual-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `polestar-3-gen1-long-range-dual-motor-performance-pack`: platform: no link in this generation; pack: no pack linked in this generation
- `polestar-4-gen1-long-range-dual-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `polestar-4-gen1-long-range-single-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-macan-electric-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-macan-electric-gen1-turbo`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-taycan-gen1-4s`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-taycan-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-taycan-gen1-turbo`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-taycan-gen1-turbo-gt`: platform: no link in this generation; pack: no pack linked in this generation
- `porsche-taycan-gen1-turbo-s`: platform: no link in this generation; pack: no pack linked in this generation
- `renault-4-e-tech-gen1-40-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `renault-4-e-tech-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `renault-5-e-tech-gen1-110-kw`: pack: no pack linked in this generation
- `renault-5-e-tech-gen1-40-kwh`: pack: no pack linked in this generation
- `renault-5-e-tech-gen1-base`: pack: no pack linked in this generation
- `renault-kangoo-e-tech-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `renault-scenic-e-tech-gen1-60-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `renault-scenic-e-tech-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `rolls-royce-spectre-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `rolls-royce-spectre-gen1-black-badge`: platform: no link in this generation; pack: no pack linked in this generation
- `smart-1-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `smart-3-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `tesla-model-x-palladium-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `tesla-model-x-palladium-plaid`: platform: no link in this generation; pack: no pack linked in this generation
- `toyota-bz4x-gen1-front-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `toyota-bz4x-gen1-front-wheel-drive-all-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf6-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf6-gen1-eco`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf6-gen1-plus`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf8-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf8-gen1-eco-awd`: platform: no link in this generation; pack: no pack linked in this generation
- `vinfast-vf8-gen1-plus-awd`: platform: no link in this generation; pack: no pack linked in this generation
- `volkswagen-id-buzz-gen1-cargo`: pack: no pack linked in this generation
- `volkswagen-id-buzz-gen1-pro`: pack: no pack linked in this generation
- `volkswagen-id5-gen1-gtx`: platform: no link in this generation; pack: no pack linked in this generation
- `volkswagen-id5-gen1-pro`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ec40-c40-base`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ec40-c40-twin-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ec40-ec40-base`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ec40-ec40-twin-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ex30-gen1-69-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ex30-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ex30-gen1-twin-motor`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ex30-gen1-twin-motor-performance`: platform: no link in this generation; pack: no pack linked in this generation
- `volvo-ex90-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `voyah-free-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-awd-performance`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-awd-performance-2025`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-long-range-2025`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-standard-range`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-standard-range-2025`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-ultra-long-range`: platform: no link in this generation; pack: no pack linked in this generation
- `xpeng-g6-gen1-ultra-long-range-2025`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-001-gen1-140-kwh-extended-range`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-001-gen1-140-kwh-extended-range-2024`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-001-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-001-gen1-base-2024`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-7x-gen1-100-kwh-extended-range`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-7x-gen1-all-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-7x-gen1-all-wheel-drive-extended-range-all-wheel-drive-100-kwh`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-7x-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-x-gen1-all-wheel-drive`: platform: no link in this generation; pack: no pack linked in this generation
- `zeekr-x-gen1-base`: platform: no link in this generation; pack: no pack linked in this generation

## Other sections

- **EPA range** (`epa_range_km`, compared with EPA figures only): 180 variants; 0 with 2+ agreeing sources, of which 0 through fueleconomy.gov.
- **Generation years vs Wikidata** (corroboration only, +/-1 year): 12 generations checked, 10 corroborated; 11 of 13 years agree.
- **Known issues** (RDW APK defects, NL): 84 generations, 232 first-registration-year cohorts (75 marked few reports), 26 defect codes.
- **Charging stats** `bnetza`: 2720 rows in, 2720 rows shipped.
- **Charging stats** `dft-charging`: 192 rows in, 192 rows shipped.
- **Charging stats** `eafo`: 898 rows in, 898 rows shipped.
- **Consumption matrix** (Trip fit, all estimates): 390 variants (29 without a WLTP or test figure), cells by rung: measured 1330, physics 665, wltp-ratio 4125; 1406 tests; 106 KB gzip.
- **Towns + climate** (GeoNames, Meteostat): 10852 towns, 9648 with January climate (30 without P10), 1204 without a station in range.
- **Charging stats to review**: 106 figures (step over 15 %, fall, revision or gone since the last release) in `data/review/charging_changes.csv`.

## Shortlist scores (T-069, editorial)

419 variants x 18 profile combinations. Rule fields present:

| Field | Variants | Share |
|---|---|---|
| ac_kw | 397 | 95% |
| bidi | 0 | 0% |
| boot_l | 224 | 53% |
| charge_100_daily | 288 | 69% |
| cooling_id | 376 | 90% |
| dc_km_per_20min | 363 | 87% |
| fast_on_400v | 195 | 47% |
| heat_pump | 27 | 6% |
| length_mm | 392 | 94% |
| one_pedal | 0 | 0% |
| real_range_km | 390 | 93% |
| real_wh_km | 390 | 93% |
| winter_range_km | 387 | 92% |

| Profile | shortlist | consider | fallback | ruled-out | not-enough-data |
|---|---|---|---|---|---|
| daily-driver | 151 | 136 | 63 | 23 | 46 |
| road-tripper | 45 | 33 | 221 | 75 | 45 |
| runabout | 55 | 304 | 26 | 4 | 30 |

## Used price bands (T-081, estimates)

223 of 419 variants have a band in at least one country.

| Country | Model bands | Sampled bands (variant) | Sampled bands (generation) | Not enough data |
|---|---|---|---|---|
| BE | 508 | 0 | 88 | 664 |
| DE | 564 | 0 | 0 | 696 |
| ES | 564 | 0 | 0 | 696 |
| FR | 564 | 0 | 0 | 696 |
| IT | 564 | 0 | 0 | 696 |
| NL | 392 | 0 | 226 | 642 |
| UK | 567 | 0 | 0 | 693 |

Back-test against manual samples: 82 rows, median absolute error 10%, median error -1% (not a gate).
Hold-out (leave one generation out, as shown to visitors): 82 rows, median absolute error 10%, real median inside the shown P25-P75 60%.
