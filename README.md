# World Salary Map: Pay for 322 Occupations in 163 Countries and a Forecast of AI Displacement to 2029

**English** · [Bahasa Indonesia](README.id.md)

An open, bilingual (Indonesian and English) website for anyone who wants to know what a job pays in another country, how pay in one country compares with the rest of the world, and how likely each job is to lose ground to machines and AI by 2029. It covers 322 occupations in 19 sectors and 163 countries with official earnings data, plus 19 more countries that only report a minimum wage. Every pay figure can be shown per month or per year, in US dollars, in PPP dollars (purchasing power) or in the country's own currency. The chance of displacement by 2029 comes from a logistic regression trained on real employment changes and adjusted for each country.

- **Website (ID/EN):** https://gregopradana-ship-it.github.io/World-Salary-Map/
- **Dashboard:** https://gregopradana-ship-it.github.io/World-Salary-Map/dashboard/

![World Salary Map dashboard in English: glass panels, a tab rail on the right and a world map of average monthly pay](docs/screenshot-en.png)

## Why this analysis exists

Salary comparisons online usually come from job adverts or self-reported surveys in a handful of rich countries. Official statistics cover far more countries, but only for broad occupation groups. At the same time, public debate about AI is full of confident claims such as "agriculture and health will never be replaced by AI" that are rarely checked against data.

This repository combines official pay and employment statistics with peer-reviewed measures of automation risk to answer six questions:

1. What does each of 322 occupations pay in each of 163 countries, and how does that compare across continents?
2. How likely is each occupation to lose ground by 2029, and how does that chance differ between countries?
3. Which occupations have a high (> 70%) probability of being computerised, and does recent evidence from 2025 to 2035 back that up?
4. Which occupations are unlikely to be replaced by AI by 2029, and what evidence supports that?
5. Are public claims that whole sectors (agriculture, health, education, creative work) are safe from AI supported by data?
6. How worried are workers in Indonesia and elsewhere, and do the public and AI experts agree?

### Peer-reviewed literature foundation

The AI part of the website rests on twelve articles in internationally indexed journals:

- **Why a > 70% threshold and a probability per occupation:** Frey & Osborne (2017) estimate the probability of computerisation for 702 US occupations and label jobs above 0.70 as high risk, with a horizon of one to two decades from 2013, which covers 2029 ([Technological Forecasting and Social Change, 114, 254-280](https://doi.org/10.1016/j.techfore.2016.08.019)).
- **Why generative AI is measured separately:** Eloundou et al. (2024) rate how much of each occupation's work large language models can speed up ([Science, 384(6702), 1306-1308](https://doi.org/10.1126/science.adj0998)). Their exposure measure complements Frey & Osborne, whose estimates predate generative AI.
- **Why the forecast is a regularised logistic regression:** ridge regression (Hoerl & Kennard 1970, [Technometrics, 12(1), 55-67](https://doi.org/10.1080/00401706.1970.10488634)) keeps the coefficients stable when the features are correlated, as automation and AI exposure are. It is compared against gradient boosting (Friedman 2001, [Annals of Statistics, 29(5), 1189-1232](https://doi.org/10.1214/aos/1013203451)). Because the training window (2021 to 2025) had more shrinking jobs than the official 2025-2035 projection implies, the base rate is corrected with the prior correction of King & Zeng (2001, [Political Analysis, 9(2), 137-163](https://doi.org/10.1093/oxfordjournals.pan.a004868)).
- **Why the country adjustment uses wages:** Acemoglu & Restrepo (2022) show that automation spreads faster where labour is costly or scarce ([Review of Economic Studies, 89(1), 1-44](https://doi.org/10.1093/restud/rdab031)). The ILO panel model tests that idea through an exposure × country wage interaction.
- **Why "high risk" is not read as "will disappear":** Arntz, Gregory & Zierahn (2017) show that occupation-level measures overstate risk compared with task-level ones ([Economics Letters, 159, 157-160](https://doi.org/10.1016/j.econlet.2017.07.001)). Autor (2015) explains why automation also complements human work ([Journal of Economic Perspectives, 29(3), 3-30](https://doi.org/10.1257/jep.29.3.3)), Acemoglu & Restrepo (2019) show that technology creates new tasks as it displaces old ones ([Journal of Economic Perspectives, 33(2), 3-30](https://doi.org/10.1257/jep.33.2.3)), and Brynjolfsson, Mitchell & Rock (2018) find that almost every occupation has some machine-learnable tasks but rarely all of them ([AEA Papers and Proceedings, 108, 43-47](https://doi.org/10.1257/pandp.20181019)).
- **Why agriculture and health get their own context:** Marinoudi et al. (2019) show that robots and machinery, not generative AI, are what reshape field work in agriculture ([Biosystems Engineering, 184, 111-121](https://doi.org/10.1016/j.biosystemseng.2019.06.013)). Topol (2019) describes AI in medicine as support for reading images and clinical data while decisions and care stay with health workers ([Nature Medicine, 25(1), 44-56](https://doi.org/10.1038/s41591-018-0300-7)).

## Main findings

### Forecast to 2029

**Displaced** here means that a job's share of total employment falls between 2025 and 2029. The forecast is a probability, not a count of lost jobs.

- **16 of 322 occupations have a chance of 70% or more in the US base model.** The highest are pharmacy technicians (77.9%), data entry keyers (77.4%), payroll and timekeeping clerks (76.7%), claims adjusters (76.1%) and bank tellers (76.1%), followed by tax preparers, bookkeeping clerks, general office clerks, dispatchers and tax examiners. Together these 16 jobs hold 5.6% of the 122 million US jobs in the catalogue.
- **The lowest chances** belong to educational and career counselors (15.6%), clergy (17.9%), childcare workers (20.0%), physical therapists (20.1%) and instructional coordinators (20.3%).
- **The chance differs by country.** Germany has 16 occupations at 70% or more, the United Kingdom 12, Japan 7, Brazil 4, and Indonesia, India and Nigeria 3 each. In **Indonesia** they are interpreters and translators (72.9%), pharmacy technicians (71.4%) and data entry keyers (70.3%); a cashier has a 59.5% chance against 69.1% in the US.
- **Technical risk and the 2029 forecast are not the same thing.** With the US mix of jobs inside each occupation group, 74.8% of Indonesian workers are in jobs with a probability of computerisation above 70%, against 39.8% in the US. Yet the employment-weighted chance of displacement by 2029 is lower in Indonesia (43.5%) than in the US (49.4%): across 83 countries, jobs that are easy to automate lost ground faster where wages are high (interaction 0.14, 90% interval 0.08 to 0.22).
- **How good is the model?** In cross-validation the logistic regression reaches an AUC of 0.688 and a Brier score of 0.222, better than the base rate (0.5 and 0.249), the probability of computerisation alone (0.639) and gradient boosting (0.621). Checked against the official BLS 2025-2035 projections it reaches an AUC of 0.668. That is useful for ranking jobs, far from certain for any single one.

### Pay

- Across the 153 countries with data from 2015 onward, the median of each country's **average monthly pay of employees is US$ 638**.
- Continental medians run from **US$ 206 in Africa** to **US$ 2,629 in Europe**, almost 13 times apart. North and Central America sit at US$ 896, Oceania at US$ 731, South America at US$ 563 and Asia at US$ 501.
- Medical specialists top the cross-country median estimates: cardiologists (US$ 3,294 a month), radiologists (US$ 3,016) and surgeons (US$ 2,986). Bakers (US$ 338), laundry workers (US$ 339) and housekeeping cleaners (US$ 354) are at the bottom.
- The median **unadjusted gender pay gap** across countries is **16.7%**.
- **Indonesia:** employees earned Rp 2.86 million a month on average in 2024 (ILO, from the national labour force survey); men Rp 3.09 million, women Rp 2.42 million, a 21.7% gap. Statistics Indonesia (BPS) reports Rp 3.42 million for August 2026. The **2027 provincial minimum wages** range from Rp 2,602,441 (Nusa Tenggara Timur) to Rp 6,136,941 (DKI Jakarta), and in 26 of the 38 provinces the 2027 minimum is higher than the August 2026 national average wage.

### Technical risk of automation

- **97 of the 319 matched occupations (30%) have a probability of computerisation above 70%.** They hold 40.8% of the 122 million US jobs in this catalogue. The highest are insurance underwriters, tax preparers, data entry keyers, telemarketers and cargo and freight agents (all 99%).
- **25 of those 97 are backed by at least two recent signals** (a falling BLS 2025-35 projection, a WEF 2025 "declining" tag, or high AI exposure). Most are office, clerical and sales roles. The full list is in [`data/export/risiko_ai_pekerjaan.csv`](data/export/risiko_ai_pekerjaan.csv).
- **20 occupations pass all four AI-resilience tests** (probability < 30%, LLM exposure < 30%, BLS AI exposure low or moderate, and no projected US decline): surgeons, anesthesiologists, dentists, physician assistants, licensed practical nurses, optometrists, radiologic technologists, paramedics, construction supervisors, electricians, power-line installers, airline pilots, ship captains, chefs, firefighters, coaches, fitness instructors, hairdressers, skincare specialists and medical equipment repairers. What they share is physical work in unstructured places, quick decisions with safety stakes, or hands-on contact with people.

### Are "AI-proof" sectors really AI-proof?

Each sector is scored on three separate signals from the median of its occupations: generative AI exposure, automation probability and labour demand to 2035. A claim is **supported** when at least two signals are good and none is bad, and **not supported** when at least two are bad. The table lists the sectors that Indonesian media headlines call safe from AI.

| Sector | Headlines calling it safe (of 25) | Generative AI | Automation | Demand to 2035 | Verdict |
|---|---:|---|---|---|---|
| Health & Medicine | 11 | moderate (30%) | low (median 0.9%) | rising (US +11.4%) | **Supported** |
| Media, Arts & Creative Industries | 11 | moderate (43%) | low (4%) | weakening (US +1.4%, WEF declining) | Partly true |
| Education | 8 | moderate (37%) | low (1%) | rising (WEF growing) | **Supported** |
| Engineering | 3 | high (46%) | low (3%) | rising (US +6.6%) | Partly true |
| Law, Government & Security | 3 | moderate (36%) | low (26%) | weakening (US +1.7%, WEF declining) | Partly true |
| Social & Religious Services | 3 | moderate (36%) | low (2%) | rising (US +9.1%) | **Supported** |
| Agriculture, Forestry & Fishing | 2 | low (7%) | high (87%) | mixed (US -2.3%, WEF growing) | Partly true |
| Information Technology & Digital | 1 | high (56%) | low (21%) | rising (US +7.9%) | Partly true |
| Business, Management & Administration | 1 | high (50%) | moderate (39%) | weakening (US +0.8%, WEF declining) | **Not supported** |
| Science & Research | 1 | high (52%) | low (7%) | rising (US +8.7%) | Partly true |
| Personal Services & Cleaning | 1 | low (9%) | moderate (68%) | rising (US +3.5%) | **Supported** |

The claim that agriculture will not be replaced by AI holds for generative AI, but field jobs are exposed to machinery: 6 of its 8 occupations are above 70%. Health is the clearest case of a sector the data back, with AI as an aid. The other eight sectors, including finance (not supported: 13 of 19 occupations above 70%), are shown in the dashboard.

### Public sentiment

- **Pew Research Center (2025):** the US public and AI experts largely agree about cashiers (73% and 73% expect fewer jobs within 20 years), but the public underrates the risk for truck drivers (33% against 62% of experts) and lawyers (23% against 38%) and worries more about teachers (43% against 31%).
- **Ipsos AI Monitor 2026:** 56% of Indonesian workers expect AI to replace their current job within five years, against a 32-country average of 35%, yet 87% expect AI to change how they do their job.
- **Indonesian media:** 18 of 25 headlines collected on 15 December 2026 call a job or sector safe from AI, 4 say it will change rather than disappear and 3 are mixed. A keyword classifier written in Python agrees with the manual coding on 84% of headlines.

## How to use the website

**Home page.** The page opens with one sentence: **As a [job] in [country]**. Pick a job and a country from the two underlined words and the card below shows the estimated average pay in local currency and the **Chance of displacement** by 2029, with its rank among all 322 jobs in that country. The country is guessed from your device time zone, and **Use my location** asks the browser for your position and matches it to a country inside the page; nothing is sent anywhere. Beside the sentence, a 3D globe turns to the chosen country; drag it to look around and click a country to pick it. **[Country] summary** and **This job's profile** open the dashboard on that country or job, and **Open dashboard** in the top bar opens it without filters. Below the sentence, three findings and a short **From data to forecast** section explain where the numbers come from.

**Dashboard.** The tabs sit in a rail on the right with an icon each (a bar at the bottom of the screen on phones). **ID / EN** switches the whole interface, including occupation and country names, and the choice is shared with the home page. The moon button switches between light and dark themes, and **Copy link** copies a link that reopens the same view. The filter bar applies to every tab: **Continent**, **Country**, **Period** (**Monthly**, **Yearly**) and **Currency** (**USD**, **PPP $**, or **Local** once a country is selected).

| Tab (rail label) | What it shows | How to use it |
|---|---|---|
| **Overview** | Headline pay for the selected area, the number of jobs **Likely displaced by 2029**, a 3D globe of pay by country, the highest- and lowest-paid occupations, pay by ISCO-08 occupation group, and medians by continent, country or sector | Switch the map between **Average**, **Per occupation** and **Minimum wage**. Click a country to open its profile, or **See AI 2029** to jump to the forecast. |
| **Occupations** (Jobs) | All 322 occupations with pay, the P25-P75 range, the US outlook and a **Displaced 2029** column with an **At risk** tag at 70% or more | Search in either language, filter by **Sector**, **ISCO group**, **Education (US)** and **AI & trends** (including **Displacement 2029 at 70% or more** and **AI-resilient (4 tests)**), sort by any column, and download the table as **CSV**. Click a row for the detail panel. |
| **AI & the Future 2029** (AI 2029) | The 2029 forecast for the selected country (or the US base model), **How the model forecasts 2029**, the technical risk list, a scatter plot of automation against generative AI, the 20 AI-resilient occupations, the sector claim check and public sentiment | Use **Top 20**, **70% or more** or **All** above the forecast list. Pick a country in the top bar to see its own forecast. Click any bar, dot or card to open the occupation or the sector's occupation list. |
| **Countries** | Every country with average pay, minimum wage, minimum wage as a share of the average, gender gap and method | Sort by any column and click a row for the country profile. |
| **Sectors** | 19 sector cards with the median pay of their occupations and average pay by ISIC Rev.4 economic activity | Click a card to list its occupations against the area's average pay. |
| **Your Country** | One page per country that gathers every tab: average pay, purchasing-power rank, gender gap, minimum wage, **2029 in [country]** with the jobs **Most likely displaced** and **Least likely displaced**, highest and lowest pay, pay by group and sector, and what workers there say. For Indonesia it adds the 2027 provincial minimum wages | The country is picked from your time zone the first time; change it with **Pick your country** or **Use my location**. |
| **Method & Sources** (Method) | Method, model performance, limitations, data sources, references, glossary, downloads and licence | Each section opens and closes on its heading; the links at the top open a section and jump to it, and **Expand all** opens every section. |

The detail panel of an occupation shows pay with **How this number is computed**, the **2029** chance of displacement for the selected country with its rank, both AI measures, **Signs of decline** and **Signs of resilience**, a country comparison, the official US and UK distributions, the US outlook and requirements, and skills. Close it with the × button or `Esc`.

Reading tips:

- **Lime green marks everything about 2029**: the **2029** badges, the highlighted cards and the 70% reference line. **Red bars and dots** are jobs at 70% or more.
- **Solid fills are official data; dotted fills are model estimates.** Badges such as **Official BLS**, **Official ONS**, **Estimate** and **Median estimate** label each figure.
- **On the globe, stronger colour means a higher value.** The seven levels are equal-sized groups within the area shown. Drag the globe to rotate it, use **+** and **−** to zoom, or focus it and use the arrow keys; it turns to the selected country or continent by itself. Hover over a country for its exact value; grey means no data.
- **Chances of displacement are shown with one decimal** (69.7% stays below the 70% threshold).
- **In the AI scatter plot,** right means easier to automate with machines or routine software and up means more tasks that a language model can speed up. Red dots have a 2029 chance of 70% or more, cyan rings are AI-resilient and grey dots are the rest.
- Region figures are medians across countries with data from 2015 onward, not population-weighted averages.
- Every chart has a **Table** button that switches it to a plain table.

## Data and method

### Data sources

| Group | Source | Used for | Licence |
|---|---|---|---|
| Pay | [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Mean and median monthly earnings by ISCO-08 group, by sex and by ISIC sector; latest national averages; minimum wages | CC BY 4.0 |
| Pay | [BLS OEWS, May 2025](https://www.bls.gov/oes/) | Mean, median, percentiles and employment per occupation in the US | Public domain |
| Pay | [ONS ASHE 2026 provisional, Table 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Annual pay of full-time employees per occupation (SOC 2020) in the UK | Open Government Licence v3.0 |
| Pay | [BPS, Sakernas](https://www.bps.go.id/) and [2027 provincial minimum wages](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | Indonesia's average wage (Aug 2025, May 2026, Aug 2026); governor decrees for 38 provinces, compiled by Katadata (9 Dec 2026) | Cited |
| Forecast | [BLS OEWS, May 2021](https://www.bls.gov/oes/), copied from the [GPTs-are-GPTs data](https://github.com/openai/GPTs-are-GPTs) | Employment per occupation in 2021, the start of the training window | Public domain |
| Forecast | [O*NET Work Context](https://www.onetcenter.org/), via the [GPTs-are-GPTs data](https://github.com/openai/GPTs-are-GPTs) | Degree of automation, exactness, repetition and structure of each job | CC BY 4.0 |
| Forecast | [ILOSTAT](https://ilostat.ilo.org/data/) (`EMP_TEMP_SEX_OC2_NB_A`, `EMP_TEMP_SEX_OCU_NB_A`) | Employment by ISCO-08 sub-major group in 140 countries (2014-2025), for the country panel model and the Your Country tab | CC BY 4.0 |
| AI | [Frey & Osborne (2017)](https://doi.org/10.1016/j.techfore.2016.08.019) | Probability of computerisation for 702 occupations | Cited (paper appendix) |
| AI | [Eloundou et al. (2024), GPTs-are-GPTs data](https://github.com/openai/GPTs-are-GPTs) | LLM exposure per occupation (beta, human raters) | MIT |
| AI | [BLS Employment Projections 2025-35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) and [BLS AI exposure categories](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | US growth, openings, typical education; relative AI exposure; the external check of the forecast | Public domain |
| AI | [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Fastest growing and declining roles, 2025-2030 | Cited |
| Public | [Pew Research Center (2025)](https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/) | US public (n = 5,410) and AI experts (n = 1,013) on which jobs AI will reduce | Cited |
| Public | [Ipsos AI Monitor 2026](https://www.ipsos.com/en/ipsos-ai-monitor) | Workers in 32 countries (n = 23,532) on AI replacing or changing their job | Cited |
| Public | [`data/raw/public_claims_media_id.csv`](data/raw/public_claims_media_id.csv) | 25 Indonesian online headlines about jobs and AI, with stance codes | Headlines and links only |
| Map | [Natural Earth via world-atlas](https://github.com/topojson/world-atlas) and the [IANA tz database](https://www.iana.org/time-zones) (`zone.tab`) | Country shapes (1:110m); time zone to country, for guessing the visitor's country | Public domain |

The raw extracts sit in `data/raw/`. The ILO, BLS and ONS pay files carry a per-row checksum; 16 Frey & Osborne values were checked against the appendix of the published paper; the ILO employment file was checked country by country against the totals of the original download.

### Pipeline summary

Every step runs in Python with the standard library only, in [`scripts/build_data.py`](scripts/build_data.py), [`scripts/ai_analysis.py`](scripts/ai_analysis.py) and [`scripts/forecast_model.py`](scripts/forecast_model.py):

1. **Official pay data:** read ILOSTAT averages for the nine ISCO-08 groups, by sector and by sex, plus minimum wages, in local currency, US$ and PPP$.
2. **Occupation estimates:** pay = the country's ISCO group average × the occupation's relative pay within its group (geometric mean of the US ratio from BLS and the UK ratio from ONS) × a damped sector premium (power 0.5, capped between 0.75 and 1.35). The US and UK views show BLS and ONS figures directly.
3. **Year update:** when a country's occupation breakdown is older than its latest national average, values are scaled to the latest year only when annual growth is between -20% and +30%. The 14 countries without an occupation breakdown use the median group structure of comparable countries.
4. **Area aggregation:** continent and world figures are medians across countries with data from 2015 onward.
5. **Forecast model (occupations):** the target is whether a job's share of US employment fell between May 2021 and May 2025 (total employment grew 10.4%; 53.9% of the 321 jobs lost share). Ten features: probability of computerisation, LLM exposure, BLS AI exposure, four O*NET work-context scales, relative wage, typical education, and a pandemic-recovery control for tourism, hospitality and food jobs that is set to zero when forecasting. A ridge logistic regression (penalty chosen by repeated stratified cross-validation, λ = 30) is compared with the probability of computerisation alone and with gradient boosting. The base rate is then corrected to the share of jobs that the BLS 2025-2035 projections expect to grow slower than total employment (44.1%), so the forecast describes 2025 to 2029 rather than the pandemic years.
6. **Forecast model (countries):** a second ridge logistic regression uses 2,192 country × ISCO sub-major group pairs from 83 countries: did the group's share fall over the latest 3 to 5 year window with the same survey source, explained by the group's automation and LLM exposure, the country's log wage (PPP) and their interactions. Only the wage terms shift a job's log-odds from the US model, using that job's own exposure, so the adjustment is zero for the US. In low-wage countries the adjustment is capped so that, at most, it removes the effect of the probability of computerisation instead of reversing it. Intervals come from 120 bootstrap resamples of countries.
7. **Technical risk:** each occupation is matched to the 702 Frey & Osborne occupations through a hand-checked SOC 2018 crosswalk. A probability above 0.70 is high risk. Recent signals: a falling BLS 2025-35 projection, a WEF 2025 declining tag, and high AI exposure (LLM beta ≥ 0.50 or a BLS category of high or very high).
8. **AI resilience:** an occupation is AI-resilient when its probability is below 0.30, its LLM exposure (human raters) is below 0.30, its BLS AI category is low or moderate, and its projected US employment does not fall.
9. **Sector claim check:** generative AI is low below 0.30, moderate up to 0.45 and high above that (median LLM exposure); automation is low below 0.30 and high when the median is at least 0.70 or at least half of the occupations are above 0.70; demand is rising at +2% or more, weakening below -2% when WEF has no growing roles, mixed below -2% when WEF has growing roles, and otherwise decided by whether WEF lists more growing or declining roles.
10. **Public sentiment:** Pew and Ipsos figures are copied from the published reports into `data/raw/`. The 25 headlines were coded by hand (safe, changing, mixed, at risk), and a keyword classifier in `scripts/ai_analysis.py` re-codes them as a consistency check.

### Model performance

| Model | Cross-validated AUC | Brier score | Log loss |
|---|---:|---:|---:|
| Ridge logistic regression (used) | 0.688 | 0.222 | 0.634 |
| Probability of computerisation only | 0.639 | 0.233 | 0.659 |
| Gradient boosting (40 trees, depth 2) | 0.621 | 0.235 | 0.661 |
| Base rate | 0.500 | 0.249 | 0.690 |
| Country panel model (grouped by country) | 0.575 | 0.245 | 0.684 |

AUC is the chance that a job which did lose share is ranked above one that did not (0.5 is a coin flip, 1 is perfect).

## Limitations

- Occupation pay estimates describe national averages for all employees, including small firms and rural areas, so they are usually lower than big-city job adverts.
- Globally priced professions (pilots, medical specialists) tend to be underestimated in low- and middle-income countries.
- Pay definitions (net or gross) and survey years differ between countries; data before 2018 is flagged as old.
- The 2029 forecast learns from one US window (2021 to 2025) that includes the recovery from the pandemic. A pandemic control and the prior correction reduce that effect but cannot remove it. The model ranks jobs moderately well (AUC about 0.69) and should not be read as certain for any single job.
- The country adjustment only uses the country's average wage and its interaction with exposure (ILO panel model, AUC about 0.58). In low-wage countries it is capped so that at most it removes the effect of the probability of computerisation; without the cap the model would reverse that effect, which the group-level data do not support. Policy, machine prices and firm structure are not modelled, and each country's data window covers different years.
- Frey & Osborne probabilities measure technical feasibility, not how many jobs are actually lost. They date from 2013, before generative AI, with a horizon of one to two decades.
- Occupation-level measures tend to overstate risk because tasks vary within an occupation (Arntz et al. 2017).
- LLM exposure can mean help rather than replacement. A high value marks the tasks that change most.
- All AI measures are built from US job tasks (O*NET). In Indonesia many jobs (agriculture, for example) use less machinery, so real automation may be slower.
- The SOC 2018 to Frey & Osborne crosswalk sometimes uses combined codes; for example all medical specialists share one "Physicians and Surgeons" value. Three jobs (nursing assistant, solar PV installer, wind turbine technician) have no match; their forecast uses the average of their ISCO group.
- Guessing the country from the time zone fails for time zones shared by several countries and for travellers; the country can always be changed by hand.
- Public views come from a US survey (Pew) and a 32-country online panel (Ipsos; the Indonesian sample is more urban and educated). The media corpus has only 25 headlines collected through a search engine and does not represent all public opinion.

## Glossary

| Term | Meaning |
|---|---|
| ISCO-08 | The ILO's international standard classification of occupations (Indonesia: KBJI 2014). Pay uses its 9 major groups; the country panel model uses its 43 sub-major groups. |
| SOC | Standard Occupational Classification, the occupation codes of the US (SOC 2018) and the UK (SOC 2020). |
| Mean | Total pay divided by the number of workers; easily pulled up by very high salaries. |
| Median | The middle value: half are above and half below. Region figures use the median across countries. |
| P25 to P75 | The range that holds the middle half of workers (25th to 75th percentile). |
| PPP $ (purchasing power parity) | International dollars that adjust for price differences between countries, so purchasing power can be compared. |
| Minimum wage / UMP | The legal wage floor; in Indonesia it is set per province (UMP). |
| Gender pay gap | The difference between men's and women's average pay divided by men's average, not adjusted for job or hours. |
| Model estimate | A figure computed from official occupation-group data rather than surveyed for that job directly. Shown with a dotted fill. |
| Relative factor | How a job's pay compares with the average of its ISCO group in the US and the UK. |
| Sector premium | A small adjustment when the job's sector pays above or below the country average. |
| Quantile | Splitting data into equally sized groups; the map uses 7 groups. |
| Dotted fill | A dot pattern on chart bars that marks a model estimate; a solid bar means official data. |
| Chance of displacement by 2029 | The forecast probability that a job's share of total employment falls between 2025 and 2029. |
| Logistic regression | A model that turns a weighted sum of features into a probability between 0 and 1. |
| Ridge | A penalty that shrinks coefficients towards zero so the model does not overfit correlated features. |
| Gradient boosting | Many small decision trees added one after another; used here as a comparison model. |
| Cross-validation | Training on part of the data and testing on the part left out, repeated several times. |
| AUC | The chance that the model ranks a job that lost share above one that did not; 0.5 is a coin flip. |
| Brier score | The mean squared error of the probabilities; lower is better. |
| Prior correction | Shifting a model's base rate to the rate expected in the period being forecast (King & Zeng 2001). |
| Country panel model | The ILO model across country × occupation-group pairs that adjusts the forecast for each country's wage level. |
| Probability of computerisation | The probability (0 to 1) that a job's tasks could technically be done by computers or machines, from Frey & Osborne (2017). |
| High risk (> 70%) | Jobs with a probability of computerisation above 0.70, the threshold Frey & Osborne use for high risk. |
| LLM exposure (beta) | Share of a job's tasks that a large language model could speed up by at least 50% (Eloundou et al. 2024). Exposure is not replacement. |
| AI exposure (BLS) | The official BLS category (Low to Very high) of how much AI could affect a job's tasks. |
| AI-resilient | A job that passes four evidence tests at once: probability of computerisation < 0.30, LLM exposure < 0.30, BLS AI category Low/Moderate, and no projected decline. |
| BLS projections 2025-35 | The official forecast of US job counts from 2025 to 2035. |
| Future proof | A label for a sector or job expected to stay in demand; here it is tested with data, not assumed. |
| Stance analysis | Grouping public statements as safe, changing, mixed or at risk; coded by hand and checked with keyword rules in Python. |

## References

1. Frey, C. B., & Osborne, M. A. (2017). The future of employment: How susceptible are jobs to computerisation? *Technological Forecasting and Social Change, 114*, 254-280. https://doi.org/10.1016/j.techfore.2016.08.019
2. Eloundou, T., Manning, S., Mishkin, P., & Rock, D. (2024). GPTs are GPTs: Labor market impact potential of LLMs. *Science, 384*(6702), 1306-1308. https://doi.org/10.1126/science.adj0998
3. Arntz, M., Gregory, T., & Zierahn, U. (2017). Revisiting the risk of automation. *Economics Letters, 159*, 157-160. https://doi.org/10.1016/j.econlet.2017.07.001
4. Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. *Journal of Economic Perspectives, 29*(3), 3-30. https://doi.org/10.1257/jep.29.3.3
5. Acemoglu, D., & Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. *Journal of Economic Perspectives, 33*(2), 3-30. https://doi.org/10.1257/jep.33.2.3
6. Brynjolfsson, E., Mitchell, T., & Rock, D. (2018). What can machines learn, and what does it mean for occupations and the economy? *AEA Papers and Proceedings, 108*, 43-47. https://doi.org/10.1257/pandp.20181019
7. Marinoudi, V., Sørensen, C. G., Pearson, S., & Bochtis, D. (2019). Robotics and labour in agriculture. A context consideration. *Biosystems Engineering, 184*, 111-121. https://doi.org/10.1016/j.biosystemseng.2019.06.013
8. Topol, E. J. (2019). High-performance medicine: The convergence of human and artificial intelligence. *Nature Medicine, 25*(1), 44-56. https://doi.org/10.1038/s41591-018-0300-7
9. Hoerl, A. E., & Kennard, R. W. (1970). Ridge regression: Biased estimation for nonorthogonal problems. *Technometrics, 12*(1), 55-67. https://doi.org/10.1080/00401706.1970.10488634
10. Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. *Annals of Statistics, 29*(5), 1189-1232. https://doi.org/10.1214/aos/1013203451
11. King, G., & Zeng, L. (2001). Logistic regression in rare events data. *Political Analysis, 9*(2), 137-163. https://doi.org/10.1093/oxfordjournals.pan.a004868
12. Acemoglu, D., & Restrepo, P. (2022). Demographics and automation. *Review of Economic Studies, 89*(1), 1-44. https://doi.org/10.1093/restud/rdab031

## Repository structure

```text
.
├── index.html                      home page: "As a [job] in [country]"
├── dashboard/
│   └── index.html                  the dashboard
├── assets/
│   ├── css/style.css               design tokens and dashboard layout (light and dark themes)
│   ├── css/landing.css             home page layout
│   ├── js/app.js                   dashboard logic and both languages (plain JavaScript)
│   ├── js/landing.js               home page logic
│   ├── js/model.js                 shared pay estimate, 2029 forecast and country detection
│   ├── js/globe.js                 3D globe used by both pages (drag, zoom, keyboard)
│   ├── fonts/                      Open Sans, Space Grotesk, IBM Plex Mono (self-hosted, OFL)
│   └── vendor/                     d3 7.9.2, topojson-client 3.1.0, world-atlas 2.0.2 (1:110m)
├── data/
│   ├── data.js                     dataset used by both pages (generated)
│   ├── export/                     CSV and JSON downloads, including the 2029 forecast per job and per country
│   └── raw/                        extracts from the official sources, studies and surveys
├── scripts/
│   ├── build_data.py               builds data.js and the exports from data/raw
│   ├── forecast_model.py           2029 forecast: ridge logistic regression, gradient boosting, country panel model
│   ├── ai_analysis.py              automation risk, AI resilience, sector claim check, sentiment
│   ├── catalog_rows.py             occupation catalogue: sector, ISCO-08 and SOC codes, names
│   ├── catalog_text.py             Indonesian descriptions, skills, UK SOC 2020 mapping, WEF tags
│   ├── catalog_text_en.py          English descriptions and labels
│   ├── method_content.py           references, glossary and limitations (both languages)
│   ├── make_standalone.py          single-file HTML build of the dashboard
│   └── verify_checksums.py         checksum check for data/raw
├── docs/
│   ├── screenshot-en.png           English screenshot used in this README
│   └── screenshot.png              Indonesian screenshot used in README.id.md
├── CONTRIBUTING.md                 how to contribute (English)
├── CONTRIBUTING.id.md              how to contribute (Indonesian)
└── LICENSE                         MIT License for the code
```

## How to reproduce and run locally

Run all commands from the repository root. Python 3 is enough; no packages are needed.

### 1. Open the website

```bash
python -m http.server 8000
```

Then open http://localhost:8000 for the home page or http://localhost:8000/dashboard/ for the dashboard.

### 2. Rebuild the data, the analysis and the forecast

```bash
python scripts/build_data.py          # data/raw -> data/data.js + data/export/ (includes the forecast models)
python scripts/verify_checksums.py    # last line: SEMUA COCOK (all rows match)
python scripts/make_standalone.py     # optional: dist/peta-gaji-dunia.html, one dashboard file that works offline
```

To update a source, replace its file in `data/raw/` with a newer release using the same columns (documented at the top of `scripts/build_data.py`, `scripts/ai_analysis.py` and `scripts/forecast_model.py`) and run the build again. The build is deterministic: running it twice gives identical files.

### 3. Publish with GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder. The home page is served at the root and the dashboard at `/dashboard/`. Links from the earlier version that open the root with a dashboard view (for example `#t=ai`) are forwarded to the dashboard.

## License

The code in this repository is released under the [MIT License](LICENSE). Data keeps the licence of its source: ILOSTAT CC BY 4.0, BLS public domain, ONS Open Government Licence v3.0, O*NET CC BY 4.0, and the Eloundou et al. data MIT; Frey & Osborne, WEF, Pew, Ipsos, BPS and the minimum-wage figures are cited with their source. Fonts are under the SIL Open Font License and the libraries in `assets/vendor/` keep their own licences. When citing an estimate or forecast, write "World Salary Map, model estimate based on ILOSTAT, BLS OEWS, ONS ASHE, O*NET, Frey & Osborne (2017) and Eloundou et al. (2024)".
