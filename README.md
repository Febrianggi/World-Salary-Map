# World Salary Map | Pay, AI replacement risk and the employment outlook to 2029

**English** · [Bahasa Indonesia](docs/README.id.md)

Explore 322 occupations across 19 sectors and 168 countries with pay data. The catalogue covers all 193 UN members and eight other areas: 20 countries report only a minimum wage and 13 report neither, and each of those pages says why. Pick a job to see what it pays, which tasks GenAI could perform and how employment in its broader group might change.

- **Website (ID/EN):** https://gregopradana-ship-it.github.io/World-Salary-Map/
- **Dashboard:** https://gregopradana-ship-it.github.io/World-Salary-Map/dashboard/

## Main findings

**50 of 322 occupations** reach 50/100 on the global GenAI task scale. Data entry clerks score 70/100. The score measures technical capability across tasks. No individual layoff probabilities are available.

In Canada, 6.3% of businesses using AI reported lower staffing and 89.4% reported no change in Q2 2025. In the US, 85 of 173 occupations losing employment share in 2021–2025 still gained workers. These indicators answer different questions.

**How to interpret the 2029 screen**

The **Both signals** filter pairs a global task score of at least 50/100 with a modelled probability of at least 50% that the local group will employ fewer people by 2029. These editorial cutoffs have no causal interpretation. In Indonesia, holding task exposure fixed and moving the decline cutoff from 40% to 50% to 60% gives 4, 1 and 0 matching occupations. Zero matches cannot establish that jobs are safe.

Every country has a 2029 outlook, from one of two sources. **This country's history** marks the 92 countries with a recent survey series of their own. **Regional reference** marks the other 109, where the figures describe the same occupation group in countries with a similar region, income and unemployment rate. The both-signals filter uses country histories only.

### Pay

- Across the 156 countries with data from 2015 onward, the median of each country's **average monthly pay of employees is US$ 643**.
- Continental medians run from **US$ 206 in Africa** to **US$ 2,624 in Europe**, almost 13 times apart. North and Central America sit at US$ 896, Oceania at US$ 731, South America at US$ 563 and Asia at US$ 534.
- Medical specialists top the cross-country median estimates: cardiologists (US$ 3,302 a month), radiologists (US$ 3,024) and surgeons (US$ 2,993). Bakers (US$ 339), laundry workers (US$ 340) and housekeeping cleaners (US$ 354) are at the bottom.
- The median **unadjusted gender pay gap** across countries is **16.8%**.
- **Indonesia:** employees earned Rp 2.86 million a month on average in 2024 (ILO, from the national labour force survey); men Rp 3.09 million, women Rp 2.42 million, a 21.7% gap. After price rises, that average buys 3.2% less than it did in 2017. Statistics Indonesia (BPS) reports Rp 3.42 million for August 2026. The **2027 provincial minimum wages** range from Rp 2,602,441 (Nusa Tenggara Timur) to Rp 6,136,941 (DKI Jakarta), and in 26 of the 38 provinces the 2027 minimum is higher than the August 2026 national average wage.

### Technical risk of automation

- **97 of the 319 matched occupations (30%) have a probability of computerisation above 70%.** They hold 40.8% of the 122 million US jobs in this catalogue. The highest are insurance underwriters, tax preparers, data entry keyers, telemarketers and cargo and freight agents (all 99%).
- **25 of those 97 are backed by at least two recent signals** (a falling BLS 2025-35 projection, a WEF 2025 "declining" tag, or high AI exposure). Most are office, clerical and sales roles. The full list is in [`data/export/automation_risk.csv`](data/export/automation_risk.csv).
- **20 occupations pass all four AI-resilience tests** (probability < 30%, LLM exposure < 30%, BLS AI exposure low or moderate, and no projected US decline): surgeons, anesthesiologists, dentists, physician assistants, licensed practical nurses, optometrists, radiologic technologists, paramedics, construction supervisors, electricians, power-line installers, airline pilots, ship captains, chefs, firefighters, coaches, fitness instructors, hairdressers, skincare specialists and medical equipment repairers. What they share is physical work in unstructured places, quick decisions with safety stakes, or hands-on contact with people.

![World Salary Map dashboard in English: slanted panels, a tab dock at the bottom and a 3D globe where country height shows average monthly pay](docs/screenshot-en.png)

## How to use the website

The home page opens with its own globe turning once per browser session; **Skip**, scrolling or any key ends it early. On the home page, change the job and country in **As a**. The globe shows estimated pay for that job in each country, and clicking a country selects it. **Share as an image** saves the answer as a picture for social media. Lines lead to the five countries where that pay buys the most. **This job's profile** opens the evidence for the selection. Use the top filters to change the period and currency. Choose a country for local projections.

| Tab (dock label) | What it shows | How to use it |
|---|---|---|
| **Overview** | Pay, coverage and the 3D globe | A blurred copy of the globe behind every tab turns to the country you pick. Country height and colour show the chosen measure. Drag to rotate, use **+** and **−** to zoom, and click a country to raise it alone. **3D** raises every country or flattens them all. The home page globe has the same buttons. With a keyboard: arrows, plus, minus and Enter. |
| **Occupations** | Pay, P25–P75, US growth and GenAI score | Open a row, then **Which tasks could AI take over?** or **How this number is computed**. **Compare with another job** puts two jobs side by side. With a country selected, a chart shows survey headcounts for the job's group and its 2029 range. |
| **Careers** | Jobs that fit your interests, major and country | Pick up to three interests, a major or both. Pick a starting point under **What matters most**, then drag the four sliders to set your own weights. Open a job for its full profile. **Which country?** ranks countries for one job by purchasing power, draws them on the globe and works out what would match your current pay there. **Reset** starts it over. **Where to next?** starts from your current job and lists similar jobs with higher pay or lower AI exposure. |
| **AI & the Future 2029** | Exposure, headcount and share | Compare **Both signals**, **Top 20** and **Table**. Expand the cutoff sensitivity check. |
| **Countries** | Pay years, minimum wages, gender gaps and purchasing power over time | Sort columns or select a country. **Did pay keep up with prices?** compares average pay with consumer prices in 61 countries. **Compare with another country** puts two countries side by side. Minimum-to-mean ratios require matching years and exclude the Jakarta proxy. |
| **Sectors** | Pay by sector | Select a sector to compare jobs. |
| **Your Country** | Your own pay against your job, purchasing power over time and estimated exposure | Type your pay under **Where does your pay stand?**; the number stays in your browser. Inspect coverage, sources and the Indonesian provincial wage panel. |
| **Method & Sources** | Model tests, glossary and files | Expand **Forecast model performance** or **Downloads & licence**. |

Dotted bars mark estimates. P25–P75 describes the middle half of pay, often inferred from US and UK ratios. A separate historical error range describes uncertainty in group growth. Time zone detection is local. Location is optional.

### Meet SaMi, the data assistant

<img src="assets/img/sami-160.webp" alt="SaMi mascot: a smiling cyan globe that is also a coin bank, looking up at the gold coin on its head" width="80" align="left">

**SaMi** (**Sa**lary **M**ap **I**ntelligence) answers questions about the numbers on this website. The mascot is a small world with a coin on its head, because every figure here is about pay around the world. Open it with the **SaMi** button in the dashboard dock or the mascot at the bottom of the home page, then type a question or pick a suggestion.

Questions go to an AI service (Gemini or Groq) together with the matching figures from this project, and the model is told to use only those figures. If the service cannot be reached, SaMi answers from the data in your browser and says that no AI was involved. Do not enter personal data.

<br clear="left">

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


Agriculture combines low LLM exposure with high exposure to machinery. The sector verdicts summarize selected indicators, and do not establish that a job is immune.

### Public sentiment

- **Pew Research Center (2025):** the US public and AI experts largely agree about cashiers (73% and 73% expect fewer jobs within 20 years), but the public underrates the risk for truck drivers (33% against 62% of experts) and lawyers (23% against 38%) and worries more about teachers (43% against 31%).
- **Ipsos AI Monitor 2026:** 56% of Indonesian workers expect AI to replace their current job within five years, against a 32-country average of 35%, yet 87% expect AI to change how they do their job.
- **Indonesian media:** 18 of 25 headlines collected on 15 December 2026 call a job or sector safe from AI, 4 say it will change rather than disappear and 3 are mixed. A keyword classifier written in Python agrees with the manual coding on 84% of headlines.

## Data and method

### Data sources

| Group | Source | Used for | Licence |
|---|---|---|---|
| Pay | [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Mean and median monthly earnings by ISCO-08 group, by sex and by ISIC sector; latest national averages; minimum wages | CC BY 4.0 |
| Pay | [BLS OEWS, May 2025](https://www.bls.gov/oes/) | Mean, median, percentiles and employment per occupation in the US | Public domain |
| Pay | [ONS ASHE 2026 provisional, Table 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Annual pay of full-time employees per occupation (SOC 2020) in the UK | Open Government Licence v3.0 |
| Pay | [BPS, Sakernas](https://www.bps.go.id/) and [2027 provincial minimum wages](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | Indonesia's average wage (Aug 2025, May 2026, Aug 2026); governor decrees for 38 provinces, compiled by Katadata (9 Dec 2026) | Cited |
| Pay | [DGBAS via Central Bank of Taiwan (2025)](https://www.cbc.gov.tw/dl-225835-da0bec44ff0f495693da7a6a72a3849e.html) and [Belstat (2025)](https://www.belstat.gov.by/upload/iblock/2d2/iotagk0izrm0ml29ar75z7rf8seyrgv1.pdf) | National average pay in Taiwan and Belarus | Cited |
| History | [BLS OEWS 2021](https://www.bls.gov/oes/) | Headcount comparison | Public domain |
| Panel | [ILOSTAT](https://ilostat.ilo.org/data/bulk/) and [World Bank](https://databank.worldbank.org/source/world-development-indicators) | ISCO-08 pay and employment, CPI, GDP per capita PPP and unemployment | CC BY 4.0 |
| Pay | [Eurostat SES 2022](https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_21/default/table) | Gross monthly EUR, 10+ employees, sectors B–S excluding O | Eurostat |
| AI | [ILO–NASK](https://github.com/pgmyrek/2025_GenAI_scores_ISCO08) | 3,265 task scores, 427 ISCO codes | CC BY 4.0 |
| AI | [Statistics Canada](https://doi.org/10.25318/3310100601-eng) | Businesses using AI in Q2 2024 and 2025 | Open Licence |
| AI | [Frey & Osborne (2017)](https://doi.org/10.1016/j.techfore.2016.08.019) | Probability of computerisation for 702 occupations | Cited (paper appendix) |
| AI | [Eloundou et al. (2024), GPTs-are-GPTs data](https://github.com/openai/GPTs-are-GPTs) | LLM exposure per occupation (beta, human raters) | MIT |
| AI | [BLS Employment Projections 2025-35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) and [BLS AI exposure categories](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | US growth, openings, typical education; relative AI exposure; the external check of the forecast | Public domain |
| AI | [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Fastest growing and declining roles, 2025-2030 | Cited |
| Careers | [O*NET 30.2 Database](https://www.onetcenter.org/database.html) (USDOL/ETA) | RIASEC interest profile per job | CC BY 4.0 |
| Careers | [NCES/BLS CIP 2020 to SOC 2018 crosswalk](https://nces.ed.gov/ipeds/cipcode/post3.aspx?y=56) | Links majors to jobs | Public domain |
| Public | [Pew Research Center (2025)](https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/) | US public (n = 5,410) and AI experts (n = 1,013) on which jobs AI will reduce | Cited |
| Public | [Ipsos AI Monitor 2026](https://www.ipsos.com/en/ipsos-ai-monitor) | Workers in 32 countries (n = 23,532) on AI replacing or changing their job | Cited |
| Public | [`data/raw/public_claims_media_id.csv`](data/raw/public_claims_media_id.csv) | 25 Indonesian online headlines about jobs and AI, with stance codes | Headlines and links only |
| Map | [Natural Earth via world-atlas](https://github.com/topojson/world-atlas) and the [IANA tz database](https://www.iana.org/time-zones) (`zone.tab`) | Country shapes (1:110m); time zone to country, for guessing the visitor's country | Public domain |

### Pipeline summary

The 54,096 country–occupation pairs include 321 BLS means and 273 reported UK means. Five other UK means use a major-group mean-to-median ratio. UK full-time ASHE 2026 provisional values use the 2025 exchange rate. The remaining 53,497 values use group pay × geometric mean of available US/UK relative pay factors × a sector adjustment (square root, bounded to 0.75–1.35). The country export distinguishes survey, reference and exchange years. Sector ratios default to one when unavailable.

Group pay is scaled only for national growth between −20% and +30% per year. A Ridge model estimates missing log group-to-national ratios from region and a quadratic in log national pay. Withholding each country's groups in turn gave median absolute percentage errors of 29.8% for national means, 12.2% for regional medians, 12.0% for ten neighbours, 11.5% for Ridge and 11.7% for chained Bayesian regression (1,326 values). Ridge's 90th percentile error was 38.9%.

A job's position within its group is tested by predicting UK pay from the US factor and the reverse, for the 277 occupations found in both. The median error is 12.9% from the US to the UK and 12.4% the other way, against 16.0% without the job factor; the 90th percentiles are 39.3% and 31.2%. Errors in other countries cannot be measured and may be larger.

Annual pay must fall between 0.1 and 10 times GDP per capita (PPP). Two ILOSTAT records fail this check and are left out: Madagascar at 0.1 dollars a month and Liberia at 23 times GDP per capita. ILOSTAT series for Palestine, Sierra Leone, Zimbabwe and the United Arab Emirates, and national statistics for Taiwan and Belarus, fill gaps in the main extract ([`pay_additions.csv`](data/raw/pay_additions.csv)).

Purchasing power over time divides average pay by the consumer price index and states it in the prices of the last year. Each country uses one survey with at least five years of data, gaps of two years at most, and a last year of 2018 or later: 61 countries qualify. A series is split where purchasing power moves by more than 25% in a year while inflation is below 20%, because such a jump usually comes from a change in the survey (Germany in 2020, for example). These cutoffs are an editorial choice. Countries whose survey reports pay in euros instead of their own currency are left out, except Denmark, whose krone is pegged to the euro ([`pay_history.csv`](data/export/pay_history.csv)).

Global exposure uses the published mean for each four-digit ISCO code times 100. Country averages weight covered groups by ILO employment and use US catalogue weights within groups. Below 50% coverage the average is withheld. AI exposure never enters the historical employment model.

### Model performance

The country panels cover 2009–2025. Forecasts from a country's own history need consecutive unflagged records from one survey, a base year of 2024 or 2025, at least 5,000 workers and 0.5% of employment in the group: 2,279 two-digit and 810 major-group series in 92 countries, plus 597 real pay baselines in 67. Features include previous growth, group size relative to the total, horizon, lagged macro indicators, region and occupation group. The regional reference drops everything that needs a local history and covers the other 109 countries. Missing macro controls and scaling use training data only.

Ridge estimates the log change in employment and logistic regression the chance that it is negative. The logistic chance is read as a second estimate of the change, and the two are averaged with equal weights (Bates & Granger 1969). Errors on held-out countries give the shape and a row-specific spread. The expected change and the chance of a decline come from this one distribution, so they cannot contradict each other. Shares follow the same steps.

Five rolling origins from 2017 through 2021 keep training outcomes strictly before each origin. Overlapping windows and revisions mean these results are retrospective. The regional reference is tested on countries it has never seen. Group models cannot identify the effect of AI adoption.

| Test, 2017–2021 origins | Cases | AUC | Brier (base rate) | Error against no change |
|---|---:|---:|---:|---:|
| Country history, two-digit groups | 11,373 | 0.643 | 0.229 (0.244) | −6.2% (−8.9% to −4.1%) |
| Country history, major groups | 4,237 | 0.651 | 0.220 (0.240) | −9.0% (−12.1% to −5.6%) |
| Regional reference, two-digit groups | 11,373 | 0.625 | 0.232 (0.245) | −5.7% (−8.3% to −3.7%) |
| Real pay | 2,676 | – | – | −0.8% (−10.9% to +9.1%) |

The ranges come from resampling whole countries. The gains are real but modest, and a country's own history adds little to what region, income and occupation group already say.

For CPI-deflated pay no model clearly beats an unchanged level, so real pay uses a flat purchasing-power baseline. Error ranges set from training data alone contained 86.4% of outcomes against a 90% target, so the published ranges are widened until they contain 90% of the test cases. Chances above 80% are rare (8 test cases) and were usually wrong. [Diagnostics](data/export/validation.json) · [Calibration](data/export/calibration.csv) · [Rolling splits](data/export/rolling_validation.csv)

## Limitations

Years, worker coverage and gross/net reporting vary. Seven legacy ISCO-88 breakdowns are approximate matches. An official group figure does not guarantee the same coverage as a local job advert. Internationally traded occupations may be understated in lower-income countries.

- Frey & Osborne probabilities measure technical feasibility, not how many jobs are actually lost. They date from 2013, before generative AI, with a horizon of one to two decades.
- Occupation-level measures tend to overstate risk because tasks vary within an occupation (Arntz et al. 2017).
- LLM exposure can mean help rather than replacement. A high value marks the tasks that change most.
- The SOC 2018 to Frey & Osborne crosswalk sometimes uses combined codes; for example all medical specialists share one "Physicians and Surgeons" value. Three jobs (nursing assistant, solar PV installer, wind turbine technician) have no match, so no probability is shown for them.
- **Which country?** uses national average prices and pay years that differ between countries. Taxes, big-city rents and visas are left out, and people who move may be paid differently from the average. Pay from before 2018 is not ranked.
- The regional reference describes a group in similar countries. It cannot see a local boom, war or policy change.
- **Careers** relies on US interest profiles, major links and education levels. The crosswalk matches program content to jobs and does not record where graduates work. The weights are an editorial choice: switching from **Balanced** to another priority keeps 6.0 of the top 10 on average. Each result therefore shows its stability: how often it stays in the top 3 (or top 10 in long lists) under 1,771 weightings. It is neither a personality test nor a chance of being hired.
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
| Logistic regression | A model that turns a weighted sum of features into a probability between 0 and 1. |
| Ridge | A penalty that shrinks coefficients towards zero so the model does not overfit correlated features. |
| Regional reference | A 2029 outlook for a country without a usable survey history, taken from the same occupation group in similar countries. |
| Gradient boosting | Many small decision trees added one after another; used here as a comparison model. |
| Cross-validation | Training on part of the data and testing on the part left out, repeated several times. |
| Brier score | The mean squared error of the probabilities; lower is better. |
| Probability of computerisation | The probability (0 to 1) that a job's tasks could technically be done by computers or machines, from Frey & Osborne (2017). |
| High risk (> 70%) | Jobs with a probability of computerisation above 0.70, the threshold Frey & Osborne use for high risk. |
| LLM exposure (beta) | Share of a job's tasks that a large language model could speed up by at least 50% (Eloundou et al. 2024). Exposure is not replacement. |
| AI exposure (BLS) | The official BLS category (Low to Very high) of how much AI could affect a job's tasks. |
| AI-resilient | A job that passes four evidence tests at once: probability of computerisation < 0.30, LLM exposure < 0.30, BLS AI category Low/Moderate, and no projected decline. |
| BLS projections 2025-35 | The official forecast of US job counts from 2025 to 2035. |
| Future proof | A label for a sector or job expected to stay in demand; here it is tested with data, not assumed. |
| Stance analysis | Grouping public statements as safe, changing, mixed or at risk; coded by hand and checked with keyword rules in Python. |
| RIASEC | The six interest types from Holland's theory: Realistic, Investigative, Artistic, Social, Enterprising and Conventional. |
| CIP | Classification of Instructional Programs, the US codes for fields of study. |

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
11. Gmyrek et al. (2025). *Generative AI and Jobs*. ILO Working Paper 140. https://doi.org/10.54394/HETP0387
12. Bates, J. M., & Granger, C. W. J. (1969). The combination of forecasts. *Operational Research Quarterly, 20*(4), 451-468. https://doi.org/10.1057/jors.1969.103
13. Nye, C. D., Su, R., Rounds, J., & Drasgow, F. (2012). Vocational interests and performance: A quantitative summary of over 60 years of research. *Perspectives on Psychological Science, 7*(4), 384-403. https://doi.org/10.1177/1745691612449021
14. Hoff, K. A., Song, Q. C., Wee, C. J. M., Phan, W. M. J., & Rounds, J. (2020). Interest fit and job satisfaction: A systematic review and meta-analysis. *Journal of Vocational Behavior, 123*, 103503. https://doi.org/10.1016/j.jvb.2020.103503

## How to reproduce and run locally

To serve the prebuilt site, use Python 3 from the repository root.

```bash
python -m http.server 8000
```

Then open http://localhost:8000 for the home page or http://localhost:8000/dashboard/ for the dashboard.

Rebuild the site from committed estimates. The consistency check also needs Node.js.

```bash
python scripts/build_data.py
python scripts/verify_checksums.py
python scripts/check_data.py
python scripts/make_standalone.py
```

To refit from the compact panels, use Python 3.12. The optional import command downloads current releases into a cache, which can change results. Skip it to reproduce the stored snapshot.

```bash
python -m pip install -r requirements-models.txt
# python scripts/import_evidence.py .cache --download
python scripts/train_models.py
python scripts/build_data.py
python scripts/check_data.py
```

[Data and licence notes](docs/data-credits.md) · [Input URLs and hashes](data/raw/evidence_sources.json) · [Quality flags](data/export/data_quality.csv) · [MIT code licence](LICENSE)
