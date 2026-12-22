# Data credits

Additional evidence retrieved on 16 December 2026. See the [download manifest](../data/raw/evidence_sources.json) for file hashes and source URLs.

Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K., Troszyński, M. 2025. *Generative AI and Jobs: A Refined Global Index of Occupational Exposure*. ILO Working Paper 140. Geneva: International Labour Office. © ILO. https://doi.org/10.54394/HETP0387

**Translations.** *This is a translation of a copyrighted work of the International Labour Organization (ILO). This translation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO translation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author(s) of the translation.*

**Adaptations.** *This is an adaptation of a copyrighted work of the International Labour Organization (ILO). This adaptation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO adaptation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author(s) of the adaptation.*

The [ILO–NASK data](https://github.com/pgmyrek/2025_GenAI_scores_ISCO08) are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We selected columns, rounded scores, matched ISCO-08 codes and multiplied scores by 100. Task descriptions retain the original English.

[ILOSTAT](https://ilostat.ilo.org/data/bulk/) and [World Bank World Development Indicators](https://databank.worldbank.org/source/world-development-indicators), CC BY 4.0. Extracts filtered and reshaped for analysis. [Eurostat SES](https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_21/default/table), 2022 edition, monthly gross earnings, establishments with at least ten employees, sectors B–S excluding O. Adapted from Statistics Canada, Canadian Survey on Business Conditions, Tables [33-10-0826-01](https://doi.org/10.25318/3310082601-eng) and [33-10-1006-01](https://doi.org/10.25318/3310100601-eng), Q2 2024 and Q2 2025, under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/reference/licence). This does not constitute an endorsement by Statistics Canada.

On 22 December 2026 we added pay for six countries that the main ILOSTAT wage extract does not list. Palestine, Sierra Leone, Zimbabwe and the United Arab Emirates use ILOSTAT series already in `monthly_pay_panel.csv`, converted with World Bank exchange rates (`PA.NUS.FCRF`, `PA.NUS.PRVT.PP`, CC BY 4.0). Taiwan uses DGBAS total monthly earnings as reported by the Central Bank, converted with the Federal Reserve G.5A annual rate. Belarus uses the Belstat annual labour report. Values, rates and links are in [`pay_additions.csv`](../data/raw/pay_additions.csv).
