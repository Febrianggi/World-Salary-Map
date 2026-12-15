# World Salary Map: Pay for 322 Occupations in 163 Countries

**English** · [Bahasa Indonesia](README.id.md)

An interactive dashboard (interface in Indonesian, *Peta Gaji Dunia*) for anyone who wants to know what a job pays in another country, or how pay in one country compares with the rest of the world. It covers 322 occupations in 19 sectors and 163 countries with official earnings data, plus 19 more countries that only report a minimum wage. Every figure can be shown per month or per year, in US dollars, in PPP dollars (purchasing power), or in the country's own currency.

**[Open the dashboard](https://febrianggi.github.io/world-salary-map/)**

![Dashboard overview: dithered world map of average monthly pay](docs/screenshot.png)

## Key findings

- Across the 153 countries with data from 2015 onward, the median of each country's **average monthly pay of employees is US$ 638**.
- Continental medians run from **US$ 206 in Africa** (38 countries) to **US$ 2,629 in Europe** (40 countries), almost 13 times apart. North and Central America sit at US$ 896, Oceania US$ 731, South America US$ 563 and Asia US$ 501.
- Medical specialists top the cross-country median estimates: cardiologists (US$ 3,294 a month), radiologists (US$ 3,016) and surgeons (US$ 2,986). Bakers (US$ 338), laundry workers (US$ 339) and housekeeping cleaners (US$ 354) are at the bottom.
- The median **unadjusted gender pay gap** across countries is **16.7%**.
- **Indonesia:** employees earned Rp 2.86 million a month on average in 2024 (ILO, from the national labour force survey); men Rp 3.09 million, women Rp 2.42 million, a 21.7% gap. Statistics Indonesia (BPS) reports Rp 3.42 million for August 2026.
- Indonesia's **2027 provincial minimum wages** range from Rp 2,602,441 (Nusa Tenggara Timur) to Rp 6,136,941 (DKI Jakarta). In 26 of the 38 provinces the 2027 minimum is higher than the August 2026 national average wage.

## What the dashboard contains

| Tab | What it shows |
|---|---|
| **Ringkasan** (overview) | The headline figure for the selected area, a short summary sentence, a world map (**Rata-rata**, **Per pekerjaan** or **Upah minimum**), the highest- and lowest-paid occupations, pay by ISCO-08 occupation group, and medians by continent, country or sector |
| **Pekerjaan** (occupations) | A table of all 322 occupations with search (Indonesian or English names), filters (**Sektor**, **Kelompok ISCO**, **Pendidikan (AS)**, **Tren & AI**), sorting and a **CSV** download. Click a row for the detail panel |
| Detail panel | Description, ISCO-08 and SOC codes, the pay figure with its typical range, **Cara angka ini dihitung** (how the number was computed), **Perbandingan antarnegara** (cross-country comparison), **Data resmi acuan** (official US and UK distributions), US projections 2025–35, typical education and training, AI exposure, WEF trend tags and skills |
| **Negara** (countries) | A sortable table of every country (average pay, minimum wage, minimum wage as a share of the average, gender gap, method), and a profile page per country |
| **Sektor** (sectors) | 19 sector cards with the median pay of their occupations, the occupation list of the selected sector, and average pay by ISIC Rev.4 economic activity |
| **Indonesia** | 2027 provincial minimum wages for 38 provinces against the BPS average wage, pay by occupation group and by sector in rupiah, and the 20 highest estimates |
| **Metodologi & Sumber** | The estimation formula, limitations, sources and licences, and links to the data files |

The filter bar applies to every tab: **Benua** (continent), **Negara** (country), **Periode** (**Bulanan** monthly, **Tahunan** yearly) and **Mata uang** (**USD**, **PPP $**, or **Lokal** once a country is selected). **Salin tautan** copies a link that reopens the same view.

## How to read the charts and indicators

- **Solid bars are official data; dotted (dithered) bars are model estimates.** The key above the bar charts repeats this, and badges such as **Resmi BLS**, **Resmi ONS**, **Estimasi** and **Median estimasi** label each figure in the detail panel.
- **On the map, denser dots mean a higher value.** The seven levels are quantile groups of equal size within the area shown; hover over a country for its exact value, and click it to open its profile. Light grey means no data.
- **Region figures are medians across countries** that have data from 2015 onward, not population-weighted averages.
- The **P25 to P75** range is where the middle half of workers fall, taken from the US and UK distribution of the same occupation.
- The **Data 20xx** badge gives the reference year of a country's survey; years before 2018 are flagged as old data.
- **USD** uses the market exchange rate of the data year; **PPP $** (2021 purchasing power parity) is the better unit for comparing living standards.
- On the Indonesia tab, the dashed line marks the BPS national average wage.
- Every chart has a **Tabel** button that switches it to a plain table.

## Data sources and updates

| Source | Used for | Licence |
|---|---|---|
| [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Mean and median monthly earnings by ISCO-08 group, by sex and by ISIC sector; latest national averages; minimum wages | CC BY 4.0 |
| [BLS OEWS, May 2025](https://www.bls.gov/oes/) | Mean, median, percentiles and employment per occupation in the US | Public domain |
| [BLS Employment Projections 2025–35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) | Growth, annual openings, typical education and training | Public domain |
| [BLS AI exposure categories](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | Relative exposure to AI (low to very high) | Public domain |
| [ONS ASHE 2026 provisional, Table 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Annual pay of full-time employees per occupation (SOC 2020) in the UK | Open Government Licence v3.0 |
| [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Fastest growing and declining roles, 2025–2030 | Cited |
| [BPS, Sakernas](https://www.bps.go.id/) | Indonesia's average wage (Aug 2025, May 2026, Aug 2026) | Cited |
| [2027 provincial minimum wages](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | Governor decrees for 38 provinces, compiled by Katadata (9 Dec 2026) | Cited |

To update: replace the files in `data/raw/` with newer releases using the same columns (documented at the top of `scripts/build_data.py`), then run `python scripts/build_data.py`. It rewrites `data/data.js` and every file in `data/export/`. `python scripts/verify_checksums.py` checks the per-row checksums of the raw files.

## How to run it locally

From the repository root:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

To rebuild the data or make a single-file copy of the dashboard:

```bash
python scripts/build_data.py          # data/raw -> data/data.js + data/export/
python scripts/verify_checksums.py    # last line: SEMUA COCOK (all rows match)
python scripts/make_standalone.py     # -> dist/peta-gaji-dunia.html
```

Python 3 is enough; no packages are needed.

## Repo structure

```
index.html                   dashboard page
assets/css/style.css         design tokens and layout (light and dark themes)
assets/js/app.js             dashboard logic (plain JavaScript)
assets/fonts/                Open Sans, Space Grotesk, IBM Plex Mono (self-hosted, OFL)
assets/vendor/               d3 7.9.2, topojson-client 3.1.0, world-atlas 2.0.2 (1:110m)
data/data.js                 dataset used by the page (generated)
data/export/                 CSV and JSON downloads, including every country x occupation estimate
data/raw/                    raw extracts from the official sources
scripts/build_data.py        builds data.js and the exports from data/raw
scripts/catalog_rows.py      occupation catalogue: sector, ISCO-08 and SOC codes, names
scripts/catalog_text.py      descriptions, skills, UK SOC 2020 mapping, WEF tags, ISIC sectors
scripts/make_standalone.py   single-file HTML build
scripts/verify_checksums.py  checksum check for data/raw
docs/screenshot.png          image used in this README
```

## Technical notes

**Estimation.** Official occupation-level pay exists in detail only for a few countries. For the others, ILOSTAT gives average monthly pay for the nine ISCO-08 major groups, and each occupation is estimated as:

```
pay(occupation, country) = country's average for the occupation's ISCO group (ILO)
                           x the occupation's relative pay within its group
                           x a damped sector premium

relative pay   = geometric mean of (occupation pay / group mean) in the US (BLS) and the UK (ONS)
sector premium = [(sector pay / national average in the country) / (same ratio in the US and UK)] ^ 0.5,
                 capped between 0.75 and 1.35
```

The US and UK views show BLS and ONS figures directly. When a country's occupation breakdown is older than its latest national average, values are scaled to the latest year (only when annual growth is between -20% and +30%). The 14 countries without an occupation breakdown (for example Japan, China and New Zealand) use the median group structure of comparable countries, labelled "struktur estimasi".

**Limitations.** Estimates describe national averages for all employees, including small firms and rural areas, so they are usually lower than job adverts in big cities. Globally priced professions (pilots, medical specialists) tend to be underestimated in low- and middle-income countries. Pay definitions (net or gross) and survey years differ between countries. Projections, education and AI exposure come from US data and describe the occupation in general.

**Design.** The look follows the "dithered" design system from typeui.sh: one data colour on white, ordered (Bayer 4x4) dithering for the map levels and for estimated values, Space Grotesk for headings and headline numbers, Open Sans for text and IBM Plex Mono for figures. Text meets WCAG AA contrast in both themes, every control is keyboard reachable with a visible focus ring, buttons and form controls are at least 44 px tall on touch screens, and the page has no horizontal scrolling at 390 px.

## Licence

Code is MIT licensed (see `LICENSE`). Data keeps the licence of its source: ILOSTAT CC BY 4.0, BLS public domain, ONS Open Government Licence v3.0; WEF, BPS and minimum-wage figures are cited with their source. Fonts are under the SIL Open Font License and the libraries in `assets/vendor/` keep their own licences. When citing an estimate, write "World Salary Map (Peta Gaji Dunia), model estimate based on ILOSTAT, BLS OEWS and ONS ASHE".
