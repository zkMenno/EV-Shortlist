# R-42 — Top-30 Popular EVs Side-by-Side Sanity Check vs EV Database (Release 8)

- **Task:** T-193 (`tasks/T-193-top30-evdb-sanity-check-voltage-backfill.md`)
- **Date:** 2026-12-02
- **Release audited:** Data release 8 (`data/releases/8/catalogue.json`, 419 variants across 260 generations)
- **Method & Data rule 2 guard:** EV Database (`ev-database.org`) was consulted **strictly as a read-only bug detector** to flag suspicious outliers, missing fields, or pack/charging mismatches in Release 8. **Zero figures were copied from EV Database into `data/manual/` or `data/seed/`.** Every fix committed in `data/manual/specs/t193-top30-sanity-fixes.yaml` and `data/manual/specs/t193-voltage-backfill.yaml` cites an official OEM spec sheet, brochure, owner's manual, or press release on a registered `cited_hosts` domain.

---

## 1. Intentional differences (NOT bugs)

Before listing genuine errors, the following systematic differences between Release 8 and EV Database are **by design** and were not altered:

1. **Real-world & winter range (`real_range_km`, `real_range_winter_km`):**
   - EV Shortlist computes its own derived real-world and winter range from our physics/consumption + WLTP ratio model (back-tested in `qa.json`), using European 0 °C motorway winter assumptions.
   - EV Database publishes its own proprietary mild/cold (-10 °C highway) range model. Differences of 5–15% on real/winter range are expected and intentional (Data rule 2: derived, not copied).
2. **10–80% DC charge time (`dc_minutes_10_80`):**
   - Where we have an OEM claim (e.g., 18 min on E-GMP 800V, 25–28 min on MEB), we show the cited claim; where no curve/claim exists, we derive an estimate from peak DC power and pack size. EV Database uses its own real-world 10–80% test curves (e.g., 27–31 min on Tesla/Polestar vs our curve-derived estimates).
3. **Tesla boot volume (`boot_l`):**
   - Release 8 cites Tesla's own Owner's Manual "Behind 2nd row" figures (`561 l` Model 3 gen1, `594 l` Highland, `854 l` Model Y gen1, `822 l` Juniper) with `confidence: low` and an explicit note that Tesla includes the under-floor well / non-VDA measurement, whereas EV Database quotes VDA-comparable estimates (e.g., 425 l for Model 3). This is already documented in `t178-top30-figures.yaml`.
4. **Hyundai/Kia E-GMP nominal vs usable kWh:**
   - Hyundai/Kia publish gross/nominal pack capacities (`58.0`, `63.0`, `72.6`, `77.4`, `84.0` kWh) without a separate official net figure in most EU sheets (see `data/seed/battery_packs.yaml` note on `egmp-84`). EV Database publishes its own *estimated* usable capacity (e.g., `~80.0 kWh` for the 84 kWh pack). We keep OEM-cited figures rather than copying EVDB's estimate — except where Release 8 had an **actually wrong pack assigned** (e.g., Ioniq 6 gen1 alias variants showing `72.6` / `50.0` kWh instead of `77.4` / `53.0` kWh).
5. **Heat pump (`heat_pump`):**
   - Release 8 intentionally leaves `heat_pump` blank (`null`) where no OEM spec sheet has been cited yet rather than guessing from memory. Where an OEM brochure explicitly states standard heat pump during this audit (e.g. Renault Scenic E-Tech), we cited it.

---

## 2. Side-by-side audit table (Top 30+ popular EV generations in Release 8)

Status legend:
- **OK** — Release 8 matches OEM specs (only intentional model/norm differences vs EVDB).
- **FIXED** — Genuine spec error or missing core field caught by sanity check; fixed in `t193-top30-sanity-fixes.yaml` with OEM citation.
- **VOLTAGE** — Missing or `not-disclosed` `voltage_class_id`; fixed in `t193-voltage-backfill.yaml` + `data/seed/variant_links.yaml`.

| # | Generation | Key variants checked | Release 8 snapshot (net kWh · WLTP · DC kW · AC kW · boot L · V) | Findings vs EVDB sanity check | Action taken |
|---|---|---|---|---|---|
| 1 | `renault-megane-e-tech-gen1` | `ev40`, `ev60` | EV40: `38.0` kWh, 298 km, 85 kW, 22 kW, 440 l, 400V; EV60: 60.0 kWh, 461 km, 130 kW, 22 kW, 440 l, 400V | **Bug:** EV40 usable battery listed as `38.0` kWh (OpenEV underestimate); Renault official usable is **40 kWh**. EV60 specs & Decision 101 range are clean. | **FIXED** (`ev40` `battery_kwh_net: 40`, Renault NL price list) |
| 2 | `tesla-model-3-gen1` | `sr-plus`, `sr-plus-lfp`, `long-range`, `long-range-2021`, `performance` | 50–75 kWh, 409–602 km, 170–250 kW, 11 kW, 561 l, 400V | Specs match across trims; boot 561 l is intentional Tesla non-VDA (low conf). | **OK** |
| 3 | `tesla-model-3-highland` | `rear-wheel-drive`, `long-range`, `performance` | 57–79 kWh, 520–629 km, 170–250 kW, 11 kW, 594 l, 400V | Specs match across trims (note: EVDB shows 60 kWh usable / 175 kW on MY25+ RWD LFP; MY24 launch Highland RWD is 57.5 kWh / 170 kW). | **OK** |
| 4 | `tesla-model-y-gen1` | `rwd`, `long-range-rwd`, `long-range`, `performance` | LR RWD: 75 kWh, 600 km, **`170` kW DC**, 11 kW, 854 l, 400V | **Bug:** `long-range-rwd` had `dc_peak_kw: 170` (copied from LFP RWD); LR RWD uses the NMC pack and charges at **250 kW** DC peak. | **FIXED** (`dc_peak_kw: 250`, Tesla Model Y specs) |
| 5 | `tesla-model-y-juniper` | `long-range-rwd`, `long-range-awd`, `performance` | LR RWD: 75 kWh, 600 km, **`170` kW DC**, 11 kW, 822 l, 400V | **Bug:** Same `dc_peak_kw: 170` error on `long-range-rwd`; official Tesla spec is **250 kW** DC peak. | **FIXED** (`dc_peak_kw: 250`, Tesla Model Y specs) |
| 6 | `volkswagen-id3-gen1` | `pure`, `pro`, `pro-2023`, `pro-s`, `gtx` | GTX: 79 kWh, 633 km, **`175` kW DC**, 11 kW, 385 l, 400V | **Bug:** `gtx` had `dc_peak_kw: 175`; VW's own ID.3 GTX press release (already cited in T-181 for 79 kWh) states **185 kW** DC peak. | **FIXED** (`dc_peak_kw: 185`, VW Newsroom) |
| 7 | `volkswagen-id4-gen1` | `pure`, `pro`, `gtx` | 52/77 kWh, 343–496 km, 110–135 kW, 7.2/11 kW, 543 l, 400V | Specs match early/mid gen1 trims. | **OK** |
| 8 | `volkswagen-id7-gen1` | `pro-77kwh`, `pro-s`, `gtx` | Pro 77 kWh: 77 kWh, 609 km, **`None` DC**, 11 kW, 532 l, 400V | **Bug:** `pro-77kwh` missing `dc_peak_kw` (`None`). VW official spec is **175 kW** DC peak. | **FIXED** (`dc_peak_kw: 175`, VW Newsroom) |
| 9 | `skoda-enyaq-gen1` | `60`, `80`, `80x`, `85`, `rs` | 58/77 kWh, 397–581 km, 125–135 kW, 11 kW, 585 l, 400V | Specs match across gen1 trims (MY24 Enyaq 85 RWD is 135 kW DC; 85x/RS 175 kW). | **OK** |
| 10 | `skoda-elroq-gen1` | `50`, `60`, `85`, `rs` | 50/60: 52/59 kWh, 376/426 km, 145/165 kW, **`None` AC**, 470 l, 400V | **Bug:** `50` and `60` missing `ac_kw` (`None`). Škoda official spec is **11 kW** AC on all Elroq variants. | **FIXED** (`ac_kw: 11`, Škoda Storyboard) |
| 11 | `hyundai-ioniq-5-gen1` | `58kwh-rwd`, `73kwh-rwd/awd`, `77kwh-rwd/awd` | 58–77.4 kWh, 384–507 km, 220 kW, 11 kW, 527 l, 800V | All 5 variants match OEM specs cleanly. | **OK** |
| 12 | `hyundai-ioniq-5-facelift` | `63kwh-rwd`, `base`, `awd`, `n` | Base/AWD: 84 kWh, 570/546 km, **`None` DC**, 11 kW, 520 l, 800V; 63 kWh: **`not-disclosed` V** | **Bug + Voltage:** `base` & `awd` missing `dc_peak_kw` (`None`; Hyundai DE press kit states **260 kW**); `63kwh-rwd` had `voltage_class_id: not-disclosed` despite E-GMP **800V** architecture. | **FIXED + VOLTAGE** (`dc_peak_kw: 260`, `800v`) |
| 13 | `hyundai-ioniq-6-gen1` | `53kwh-rwd`, `77kwh-rwd/awd`, `standard-range`, `long-range`, `awd` | Alias variants (`standard-range`, `long-range`, `awd`): **`boot_l: None`**, **`50.0` / `72.6` kWh**! Seed variants (`53kwh-rwd`, `77kwh-rwd/awd`): **`wltp_range_km: None`**, `53kwh-rwd` **`dc_peak_kw: None`** | **Bug (incl. A-39 N1):** Alias variants missing `boot_l: 401` and carry wrong pack sizes (`72.6` instead of **77.4 kWh**, `50.0` instead of **53.0 kWh** — Ioniq 6 never shipped with the 72.6 kWh pack). Seed variants missing WLTP (`614 km` 77 RWD, `583 km` 77 AWD, `429 km` 53 RWD) and `53kwh-rwd` missing DC peak. | **FIXED** (A-39 N1 + battery/WLTP/DC, Hyundai UK & EU newsroom) |
| 14 | `hyundai-kona-electric-os` | `39kwh`, `64kwh` | 39.2/64.0 kWh, 305/484 km, 50/77 kW, 7.2 kW, 332 l, 400V | Specs match early gen1 Kona OS (early MY19-20 had 7.2 kW AC; MY21+ 11 kW optional/standard). | **OK** |
| 15 | `hyundai-kona-electric-sx2` | `standard-range`, `long-range` | 48.4/65.4 kWh, 377/514 km, 102/105 kW, 10.4 kW, 466 l, 400V | Specs match SX2 cleanly (10.4–11 kW AC depending on market spec). | **OK** |
| 16 | `kia-ev6-gen1` | `58kwh-rwd`, `77kwh-rwd/awd`, `gt` | 58/77.4 kWh, 394–528 km, 175–230 kW, 11 kW, 490/480 l, 800V | All 4 variants match OEM specs cleanly. | **OK** |
| 17 | `kia-ev6-facelift` | `63kwh-rwd`, `84kwh-rwd`, `84kwh-awd` | 63/84 kWh, 428–560 km, 195–263 kW, **`None` AC** on 63 & 84 RWD, 490 l, **`not-disclosed` V** on 63 | **Bug + Voltage:** `63kwh-rwd` & `84kwh-rwd` missing `ac_kw` (`None`; Kia spec is **11 kW** AC); `63kwh-rwd` had `voltage_class_id: not-disclosed` despite E-GMP **800V**. | **FIXED + VOLTAGE** (`ac_kw: 11`, `800v`) |
| 18 | `kia-ev3-gen1` | `standard-range`, `long-range`, `awd` | SR/LR: 54.2/78.0 kWh, 436/605 km, **`None` DC**, **`None` AC** on SR, 460 l, 400V | **Bug:** `standard-range` & `long-range` missing `dc_peak_kw` (Kia NL states **101 kW** for 58.3 kWh and **128 kW** for 81.4 kWh); `standard-range` missing `ac_kw` (**11 kW**). | **FIXED** (`dc_peak_kw: 101/128`, `ac_kw: 11`, Kia NL/FI) |
| 19 | `kia-niro-ev-de` | `39kwh`, `64kwh` | 39/64 kWh, 289/455 km, 50/77 kW, 7.2/11 kW, 451 l, 400V | Specs match cleanly. | **OK** |
| 20 | `kia-niro-ev-sg2` | `65kwh` | 64.8 kWh, 460 km, 80 kW, 11 kW, 475 l, 400V | Specs match cleanly. | **OK** |
| 21 | `mg-mg4-gen1` | `standard`, `long-range`, `extended-range`, `xpower` | 50.8–74.4 kWh, 350–520 km, 117–150 kW, 11 kW, 363/388 l, 400V | Specs match cleanly (note: `standard` 51 kWh has 6.6 kW AC in some markets, 11 kW in others; kept as-is). | **OK** |
| 22 | `volvo-ex30-gen1` | `base`, `69-kwh`, `twin-motor`, `twin-motor-performance` | 49/66 kWh, 341–476 km, 153 kW, 11 kW, 318 l, **`None` V** | **Voltage:** All 4 variants missing `voltage_class_id` (`None`). Volvo Cars AT press release explicitly states **400 V** operating voltage. (Note: `base` 51 kWh LFP DC peak is 134 kW vs 153 kW on 69 kWh NMC; logged for OEM datasheet check if a public Volvo PDF states 134 kW directly.) | **VOLTAGE** (`400v`, `voltage_nominal_v: 400`) |
| 23 | `polestar-2-gen1` | `sr-single-fwd`, `lr-single-fwd`, `lr-single-rwd-my24`, `lr-dual` | 67–79 kWh, 440–647 km, 130–205 kW, 11 kW, 405 l, 400V | Specs match across MY20–MY24 trims cleanly. | **OK** |
| 24 | `bmw-i4-g26` | `edrive35`, `edrive40`, `xdrive40`, `m50` | 67.0/81.3 kWh, 464–573 km, 180/207 kW, 11 kW, 470 l, 400V | Specs match cleanly. | **OK** |
| 25 | `bmw-ix1-gen1` | `xdrive30` | 64.7 kWh, 432 km, 130 kW, 11 kW, 490 l, **`None` V** | **Voltage:** Missing `voltage_class_id` (`None`). BMW Group Newsroom states `Voltage: 286 V` nominal (400 V class native charging architecture). | **VOLTAGE** (`400v`, `voltage_nominal_v: 286` + `class_override_note`) |
| 26 | `peugeot-e-208-p21` | `50kwh`, `51kwh` | 46.3/48.1 kWh, 362/400 km, 100 kW, 11 kW, 309 l, 400V | Specs match cleanly. | **OK** |
| 27 | `peugeot-e-2008-p24` | `50kwh`, `54kwh` | 50 kWh: 46.3 kWh, 342 km, 100 kW, 11 kW, 405 l, 400V; 54 kWh: 50 kWh, 404 km, 100 kW, 11 kW, **`None` boot**, 400V | **Bug:** `54kwh` missing `boot_l` (`None`). Stellantis E-2008 facelift press release states **434 litres** (under parcel shelf). | **FIXED** (`boot_l: 434`, Stellantis Media) |
| 28 | `renault-5-e-tech-gen1` | `40-kwh`, `110-kw`, `base` | **`38.0` / `50.0` kWh**, 323/400 km, 80/100 kW, 11 kW, 326 l, heat pump std, 400V | **Bug:** Usable battery capacities listed as `38.0` and `50.0` kWh (OpenEV underestimate); Renault official usable capacities are **40 kWh** and **52 kWh**. | **FIXED** (`battery_kwh_net: 40/52`, Renault UK eBrochure) |
| 29 | `renault-scenic-e-tech-gen1` | `60-kwh`, `base` (87 kWh) | **`57.0` / `84.0` kWh**, 438/609 km, **`150` kW on 60 kWh**, 22 kW, 545 l, **`None` V** | **Bug + Voltage:** Usable batteries listed as `57.0` / `84.0` instead of **60 / 87 kWh**; `60-kwh` had `dc_peak_kw: 150` instead of **130 kW**; `voltage_class_id` missing (`None` -> AmpR Medium / CMF-EV **400V**); standard heat pump unrecorded. | **FIXED + VOLTAGE** (`battery_kwh_net: 60/87`, `dc_peak_kw: 130`, `heat_pump: standard`, `400v`) |
| 30 | `audi-q4-e-tron-gen1` | `35`, `40`, `50-quattro` | 52/77 kWh, 333–508 km, 100–125 kW, 7.2/11 kW, 520 l, 400V | Specs match early gen1 trims cleanly. | **OK** |
| 31 | `ford-explorer-gen1` | `base` | 75.0 kWh, 530 km, 150 kW, 11 kW, **`None` boot**, **`None` V** | **Bug + Voltage:** Missing `boot_l` (Ford Europe states **450 litres**) and `voltage_class_id` (`None` -> VW MEB **400V**). | **FIXED + VOLTAGE** (`boot_l: 450`, `400v`) |
| 32 | `ford-mustang-mach-e-gen1` | `sr-rwd`, `er-rwd`, `er-awd`, `select`, `premium`, `extended-range`, `gt` | `er-rwd` & `er-awd`: **`wltp_range_km: None`** (`er-rwd` also `real_range_km: None`) | **Bug:** Missing WLTP range on `er-rwd` and `er-awd`. Ford Europe states **600 km** (pre-2026 ER RWD) and **555 km** (ER AWD). | **FIXED** (`wltp_range_km: 600/555`, Ford From the Road) |
| 33 | `byd-atto-3-gen1` | `60kwh`, `standard-range-extended-range`, `standard-range` | 60.5 kWh, 420 km, **`70` kW DC** on `standard-range-extended-range`, **`7.0` kW AC** on all trims, 440 l, 400V | **Bug:** EU Atto 3 Comfort/Design has **11 kW** 3-phase AC (7 kW was AU/early single-phase), and 60 kWh Atto 3 charges at **88 kW** DC peak (not 70 kW). | **FIXED** (`ac_kw: 11`, `dc_peak_kw: 88`, BYD UK/EU) |
| 34 | `byd-seal-gen1` | `dynamic`, `standard`, `premium`, `performance`, `standard-performance` | 61.4/82.6 kWh, 460–570 km, 110/150 kW, 11 kW, 400 l, **`None` V** | **Voltage:** All 5 variants missing `voltage_class_id` (`None`). BYD e-Platform 3.0 (**400V** class; 420–750 V charging boost). | **VOLTAGE** (`400v`, `byd-e-platform-3`) |
| 35 | `fiat-500e-332` | `24kwh`, `42kwh`, `icon`, `la-prima`, `pop` | 21.3/37.3 kWh, 190–337 km, 50/85 kW, 6.6/11 kW, 185 l, 400V | Specs match cleanly across all trims. | **OK** |

---

## 3. Top-40 voltage architecture backfill summary

In Release 8, **116 / 133 variants (87.2%)** in the top 40 popular generations (`apps/web/src/config/popularity.generated.json`) had a known `voltage_class_id` (`400v` or `800v`); **17 variants across 7 generations** were `null` or `not-disclosed`:

1. `volvo-ex30-gen1` (4 variants) → `400v` (`voltage_nominal_v: 400`, Volvo Cars Media AT press release)
2. `hyundai-ioniq-5-facelift-63kwh-rwd` (1 variant) → `800v` (Hyundai DE press kit, E-GMP 800V architecture; 523 V nominal override)
3. `kia-ev6-facelift-63kwh-rwd` (1 variant) → `800v` (Kia Europe/AT, E-GMP 800V architecture)
4. `bmw-ix1-gen1-xdrive30` (1 variant) → `400v` (`voltage_nominal_v: 286`, BMW Group Newsroom, 400V-class override)
5. `zeekr-001-gen1` (4 variants) → `400v` (EU MY24 SEA1 400V architecture)
6. `xpeng-p7-plus-gen1` (2 variants) → `800v` (XPENG DE official model page: 800V SiC platform)
7. `volkswagen-id5-gen1` (2 variants) → `400v` (VW MEB platform, VW Newsroom)
8. `renault-scenic-e-tech-gen1` (2 variants) → `400v` (Renault AmpR Medium / CMF-EV platform)

In addition, we backfilled 5 popular generations in ranks 41–55 (`bmw-ix3-gen1`, `opel-mokka-gen1`, `ford-explorer-gen1`, `zeekr-7x-gen1` [800V], and `byd-seal-gen1`), raising top-40 coverage from **87.2% (116/133)** to **100.0% (133/133)** (exceeding the ≥ 95% target).
