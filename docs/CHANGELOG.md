# Changelog

**English** · [Bahasa Indonesia](CHANGELOG.id.md)

Commit-by-commit change history and modified files in this repository (newest first).

Status legend: `A` Added · `M` Modified · `D` Deleted · `R` Renamed

## Contents

- [2026-12-29: Resize only the scatter plot in the AI tab](#2026-12-29-resize-only-the-scatter-plot-in-the-ai-tab)
- [`d988983` (2026-12-28): Add a pull request template](#d988983-2026-12-28-add-a-pull-request-template)
- [`f1726c5` (2026-12-27): Check every pull request before a maintainer reviews it](#f1726c5-2026-12-27-check-every-pull-request-before-a-maintainer-reviews-it)
- [`18bc376` (2026-12-25): Open the home page with its own globe](#18bc376-2026-12-25-open-the-home-page-with-its-own-globe)
- [`982e91b` (2026-12-25): Make the Indonesian text read naturally](#982e91b-2026-12-25-make-the-indonesian-text-read-naturally)
- [`d112067` (2026-12-25): Put two countries or two jobs side by side](#d112067-2026-12-25-put-two-countries-or-two-jobs-side-by-side)
- [`aab1cc6` (2026-12-25): Suggest where to move from your current job](#aab1cc6-2026-12-25-suggest-where-to-move-from-your-current-job)
- [`86989d4` (2026-12-25): Share a result as an image](#86989d4-2026-12-25-share-a-result-as-an-image)
- [`94c5521` (2026-12-25): Show where your own pay stands](#94c5521-2026-12-25-show-where-your-own-pay-stands)
- [`7eebdbe` (2026-12-25): Show whether pay kept up with prices](#7eebdbe-2026-12-25-show-whether-pay-kept-up-with-prices)
- [`49175b0` (2026-12-23): Give every situation its own cursor](#49175b0-2026-12-23-give-every-situation-its-own-cursor)
- [`bfa7fa4` (2026-12-23): Give World Salary Map its own logo](#bfa7fa4-2026-12-23-give-world-salary-map-its-own-logo)
- [`4197de8` (2026-12-23): Respond faster to clicks and download less data](#4197de8-2026-12-23-respond-faster-to-clicks-and-download-less-data)
- [`240f198` (2026-12-23): Meet SaMi and give every tab a designed icon](#240f198-2026-12-23-meet-sami-and-give-every-tab-a-designed-icon)
- [`3e8d90c` (2026-12-23): Make the dock smaller and calm the background globe](#3e8d90c-2026-12-23-make-the-dock-smaller-and-calm-the-background-globe)
- [`f3eac1e` (2026-12-23): Show a blurred globe behind the dashboard](#f3eac1e-2026-12-23-show-a-blurred-globe-behind-the-dashboard)
- [`a418576` (2026-12-23): Move quick search into the floating navigation](#a418576-2026-12-23-move-quick-search-into-the-floating-navigation)
- [`777818b` (2026-12-23): Remove the box around the top navigation](#777818b-2026-12-23-remove-the-box-around-the-top-navigation)
- [`ae27305` (2026-12-23): Keep the dashboard bar in view while scrolling](#ae27305-2026-12-23-keep-the-dashboard-bar-in-view-while-scrolling)
- [`10e231b` (2026-12-23): Move the tabs and the assistant into a dock at the bottom](#10e231b-2026-12-23-move-the-tabs-and-the-assistant-into-a-dock-at-the-bottom)
- [`0181454` (2026-12-23): Slant content boxes and round the tabs and navigation](#0181454-2026-12-23-slant-content-boxes-and-round-the-tabs-and-navigation)
- [`c3dfb15` (2026-12-23): Keep button text readable on hover and remove empty chart space](#c3dfb15-2026-12-23-keep-button-text-readable-on-hover-and-remove-empty-chart-space)
- [`921065a` (2026-12-22): Refine dashboard hierarchy, quick search, motion, and obsidian dark mode](#921065a-2026-12-22-refine-dashboard-hierarchy-quick-search-motion-and-obsidian-dark-mode)
- [`81dfba2` (2026-12-22): Fix the light and dark themes and add a reset](#81dfba2-2026-12-22-fix-the-light-and-dark-themes-and-add-a-reset)
- [`679bcd7` (2026-12-22): Let visitors set their own ranking weights](#679bcd7-2026-12-22-let-visitors-set-their-own-ranking-weights)
- [`679bcd7` (2026-12-22): Load the pages faster and stop the layout from jumping](#679bcd7-2026-12-22-load-the-pages-faster-and-stop-the-layout-from-jumping)
- [`679bcd7` (2026-12-22): Raise only the selected country on the globe](#679bcd7-2026-12-22-raise-only-the-selected-country-on-the-globe)
- [`679bcd7` (2026-12-22): Show how stable each career recommendation is](#679bcd7-2026-12-22-show-how-stable-each-career-recommendation-is)
- [`f061144` (2026-12-22): Compare countries for one job on the globe](#f061144-2026-12-22-compare-countries-for-one-job-on-the-globe)
- [`1c38b4c` (2026-12-22): Recommend careers from interests, major and country](#1c38b4c-2026-12-22-recommend-careers-from-interests-major-and-country)
- [`78c2260` (2026-12-22): Chart employment history next to the 2029 outlook](#78c2260-2026-12-22-chart-employment-history-next-to-the-2029-outlook)
- [`4f3b314` (2026-12-22): Add a link preview and automatic checks](#4f3b314-2026-12-22-add-a-link-preview-and-automatic-checks)
- [`61ff989` (2026-12-22): Show pay as country height on a 3D globe](#61ff989-2026-12-22-show-pay-as-country-height-on-a-3d-globe)
- [`f76e9d5` (2026-12-22): Give every country a consistent 2029 outlook](#f76e9d5-2026-12-22-give-every-country-a-consistent-2029-outlook)
- [`d80c282` (2026-12-22): Share helpers and correct misleading labels](#d80c282-2026-12-22-share-helpers-and-correct-misleading-labels)
- [`b45b02d` (2026-12-21): Fix UMP and US pay field names in Salary Assistant context builder](#b45b02d-2026-12-21-fix-ump-and-us-pay-field-names-in-salary-assistant-context-builder)
- [`3dddb8e` (2026-12-21): Configure Cloudflare Worker URL for assistant](#3dddb8e-2026-12-21-configure-cloudflare-worker-url-for-assistant)
- [`79c1111` (2026-12-21): Add hybrid Salary Assistant and Cloudflare Worker proxy](#79c1111-2026-12-21-add-hybrid-salary-assistant-and-cloudflare-worker-proxy)
- [`9739719` (2026-12-16): Manage files location](#9739719-2026-12-16-manage-files-location)
- [`1296862` (2026-12-16): Separate AI task exposure from employment forecasts](#1296862-2026-12-16-separate-ai-task-exposure-from-employment-forecasts)
- [`053a991` (2026-12-15): Add a 3D globe and collapsible method sections](#053a991-2026-12-15-add-a-3d-globe-and-collapsible-method-sections)
- [`599c39a` (2026-12-15): Keep numbers and labels inside their boxes](#599c39a-2026-12-15-keep-numbers-and-labels-inside-their-boxes)
- [`ec09534` (2026-12-15): Add contributing guides and keep English terms in Indonesian text](#ec09534-2026-12-15-add-contributing-guides-and-keep-english-terms-in-indonesian-text)
- [`1194208` (2026-12-15): Forecast displacement to 2029, add a home page and a Your Country tab](#1194208-2026-12-15-forecast-displacement-to-2029-add-a-home-page-and-a-your-country-tab)
- [`ae4f844` (2026-12-15): Add bilingual UI, AI risk, and rewrite READMEs](#ae4f844-2026-12-15-add-bilingual-ui-ai-risk-and-rewrite-readmes)
- [`93e4e50` (2026-12-15): Update LICENSE](#93e4e50-2026-12-15-update-license)
- [`84c0832` (2026-12-15): Initial commit: upload World-Salary-Map](#84c0832-2026-12-15-initial-commit-upload-world-salary-map)

---

## 2026-12-29: Resize only the scatter plot in the AI tab

Changing the window size rebuilt the whole AI tab, which reset opened tables and the search focus.

### What changed

- **Resizing (`assets/js/app.js`):** the scatter plot watches its own width and redraws only itself. Tables, filters, focus and scroll position stay as they are.
- **Reference labels (`assets/js/app.js`):** the label above a bar chart, such as "50", keeps its place above its line when the width changes, in every tab.

### Changed files (3)

- `M` `assets/js/app.js` — redraw the scatter plot when its width changes, keep reference labels in place
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the hash of the previous one
- `M` `docs/CHANGELOG.md` — this entry, and the hash of the previous one

---

## `d988983` (2026-12-28): Add a pull request template

A new pull request now opens with a short form instead of an empty box. It asks for what the reviewers need: what changed and why, the source of any new figure, and how the change was checked.

### Changed files (5)

- `A` `.github/pull_request_template.md` — the form, with a link to the author readiness checklist in both languages
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/CONTRIBUTING.id.md` — the same in Indonesian
- `M` `docs/CONTRIBUTING.md` — the first step of a pull request mentions the template

---

## `f1726c5` (2026-12-27): Check every pull request before a maintainer reviews it

A pull request now goes through CI first, then an AI review, then a maintainer. Until now CI only checked the data, so a page that failed to open could still be merged.

### What changed

- **CI (`.github/workflows/ci.yml`):** replaces `check-data.yml` and keeps all of its checks. A second job opens the pages. **CI required** is green only when both jobs pass, so one check is enough for a merge rule. A new push cancels the older run, and the actions are pinned to a commit.
- **Page check (`scripts/check_pages.py`):** opens the home page and the eight dashboard tabs in Chrome, in both languages, at desktop and phone width. It stops on script errors, missing files, the wrong language, empty pages and sideways scrolling.
- **Title check (`.github/workflows/pr-title.yml`):** the title follows `type(scope): message`, because it becomes the commit message.
- **AI review (`.coderabbit.yaml`):** settings for CodeRabbit, with the rules of this project for data, scripts, pages, the Worker and workflows. It takes effect after the repository owner installs the CodeRabbit app.

<details><summary>Changed files (9)</summary>

- `A` `.coderabbit.yaml` — review rules per folder; generated and vendor files are skipped
- `D` `.github/workflows/check-data.yml` — moved into `ci.yml`
- `A` `.github/workflows/ci.yml` — replaces `check-data.yml`: data job, page job and one combined result
- `A` `.github/workflows/pr-title.yml` — checks the title
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/CONTRIBUTING.id.md` — the same in Indonesian
- `M` `docs/CONTRIBUTING.md` — the steps a pull request goes through
- `A` `scripts/check_pages.py` — opens the pages in Chrome

</details>

---

## `18bc376` (2026-12-25): Open the home page with its own globe

The first visit in a browser session starts with an empty page. The globe appears, turns in the middle of the screen and moves to its place, and only then the text comes in. It is the page's own 3D globe, so there is no video and no extra download.

### What changed

- **Opening (`index.html`, `assets/js/landing.js`, `assets/css/landing.css`):** the countries start flat and rise once the globe is in place. **Skip**, scrolling, touching to scroll or any key ends it early. A failed or slow globe never holds the page for more than 1.8 seconds.
- **When it stays away:** on later page views in the same session, on links to a section, when reduced motion or data saving is on, and in browsers without WebGL2.
- **Turning at a set pace (`assets/js/globe.js`):** `enter()` turns the globe and slows down at the chosen country.
- **Fix for browsers without WebGL2 (`assets/js/globe.js`):** the flat fallback map stopped with an error since `4197de8`, because it called a D3 helper that is no longer bundled. It now uses the bundled one.

### Changed files (8)

- `M` `README.md` — one sentence about the opening
- `M` `assets/css/landing.css` — start, landing and Skip styles
- `M` `assets/js/globe.js` — `enter()` and the fallback map fix
- `M` `assets/js/landing.js` — runs the opening
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — the same in Indonesian
- `M` `index.html` — start check and the Skip button

---

## `982e91b` (2026-12-25): Make the Indonesian text read naturally

Some Indonesian sentences read like word-for-word translations. They are rewritten so that they sound like Indonesian. In English only the note about the coloured bar changes.

### What changed

- **Comparisons (`assets/js/app.js`):** comparing two countries or jobs now uses "Bandingkan" and "Terhadap" instead of words taken from contests. The line about the coloured bar is clearer in both languages.
- **Labels and sentences (`assets/js/app.js`, `assets/js/landing.js`):** stiff, shortened or half-English labels are written out, such as "Atur ulang" for "Reset" and "Rincian" for "Detail".
- **One form of address (`assets/js/app.js`, `assets/js/bot.js`):** sentences use "kamu" throughout. The tab keeps its name, Negara Anda.
- **Technical terms:** established English terms such as probability of computerisation and AI-resilient stay as they are, and the glossary explains them.
- **Data text and docs (`scripts/method_content.py`, `scripts/build_data.py`, `docs/README.id.md`):** two method sentences, one source description and the Indonesian README follow the same wording. No figures changed.

<details><summary>Changed files (11)</summary>

- `M` `assets/js/app.js` — Indonesian text of the dashboard
- `M` `assets/js/bot.js` — form of address and one term in SaMi
- `M` `assets/js/landing.js` — three sentences on the home page
- `M` `data/detail.js` — generated, text only
- `M` `data/export/dataset.json` — generated, text only
- `M` `data/export/sources.json` — generated, text only
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — follows the new wording
- `M` `scripts/build_data.py` — one source description
- `M` `scripts/method_content.py` — two method sentences

</details>

---

## `d112067` (2026-12-25): Put two countries or two jobs side by side

Comparing two places meant opening two pages and remembering the numbers. Both sides now face each other in one table.

### What changed

- **Two countries (`assets/js/app.js`):** "Compare with another country" in a country profile shows average pay, pay for one job, the minimum wage, the gender pay gap, AI exposure and the 2029 outlook. Pay is adjusted for local prices.
- **Two jobs (`assets/js/app.js`):** "Compare with another job" in a job profile shows pay, AI exposure, the 2029 outlook and typical education for the selected country or area.
- **Reading it (`assets/css/style.css`):** bars grow from the middle to both sides. The coloured bar marks the stronger side, and the page says what that means. Missing numbers stay empty, and Indonesia's minimum wage is left out because it is set by province.
- **Links (`assets/js/app.js`):** both choices are part of the link you share, and Your Country has a button to the country comparison.

### Changed files (6)

- `M` `README.md` — the two comparisons
- `M` `assets/css/style.css` — the table and its bars
- `M` `assets/js/app.js` — both comparisons
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the two comparisons

---

## `aab1cc6` (2026-12-25): Suggest where to move from your current job

Find a Career started from interests or a major. People who already work can now start from their current job.

### What changed

- **New view (`assets/js/app.js`, `assets/css/style.css`):** "Where to next?" in Careers lists jobs that are close to yours and pay at least 10% more, have AI exposure at least 5 points lower, or both. Each one shows the skills you already use and the ones to add.
- **How closeness works (`assets/js/model.js`):** a job counts as similar when it shares at least one main skill and its O*NET interest profile correlates at 0.8 or more. The closest jobs come first. These cutoffs are an editorial choice, explained under Method.
- **Education (`assets/js/app.js`):** jobs that usually ask for more education are hidden at first. The page says how many there are, and one choice shows them.
- **From a job profile (`assets/js/app.js`):** a link under Skills opens the view for that job. The choices are part of the link you share.
- **Dropdowns (`assets/css/style.css`):** a long choice such as "North & Central America" now stops before the arrow instead of running under it.
- **Check (`scripts/check_data.py`):** the data check runs the function for all 322 jobs in three countries.

### Changed files (8)

- `M` `README.md` — the new view
- `M` `assets/css/style.css` — three figures per job in one row
- `M` `assets/js/app.js` — the view, the link and the method text
- `M` `assets/js/model.js` — finds similar jobs
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the new view
- `M` `scripts/check_data.py` — checks the function

---

## `86989d4` (2026-12-25): Share a result as an image

Until now a result could only be shared as a link. A button now turns it into a 1200 x 630 picture that fits X, LinkedIn and link previews.

### What changed

- **Card (`assets/js/model.js`):** the browser draws the picture itself, with the logo, the main number, the range, the source, the year and the address of the website. It follows the light or dark theme that is in use, and nothing is uploaded.
- **Three places (`index.html`, `assets/js/landing.js`, `assets/js/app.js`):** the answer on the home page, the profile of a job in one country, and the purchasing power card of a country.
- **Phones (`assets/js/model.js`):** where the browser allows it, the button opens the share menu of the phone. Everywhere else the picture is saved as a PNG file.

### Changed files (8)

- `M` `README.md` — the new button
- `M` `assets/js/app.js` — button in the job profile and the purchasing power card
- `M` `assets/js/landing.js` — button on the home page
- `M` `assets/js/model.js` — draws and shares the card
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the new button
- `M` `index.html` — button on the home page

---

## `94c5521` (2026-12-25): Show where your own pay stands

The website showed what a job pays, but not what that means for one person. In Your Country you can now enter your job and your pay and see where it stands.

### What changed

- **New card (`assets/js/app.js`, `assets/css/style.css`):** "Where does your pay stand?" tells whether your pay is below, within or above the middle half of workers in that job and country. It also compares it with the average for the job, the average of all employees and the minimum wage.
- **Privacy (`assets/js/app.js`):** the number stays in the browser. It is not sent, not stored and not part of the link you share.
- **Honest range (`assets/js/app.js`):** a dotted band marks an estimated range and a solid band official data from the United States or the United Kingdom. The card names the year of the data and warns when an amount looks incomplete.
- **One form for both places (`assets/js/app.js`):** the pay you type here is also filled in under "Which country?" in Careers, and the job list now has one shared function.

### Changed files (6)

- `M` `README.md` — the new card
- `M` `assets/css/style.css` — the band and the marker
- `M` `assets/js/app.js` — the card and the shared form
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the new card

---

## `7eebdbe` (2026-12-25): Show whether pay kept up with prices

A higher wage does not always buy more. Country pages now compare average pay with consumer prices, year by year, for 61 countries.

### What changed

- **New card (`assets/js/app.js`, `assets/css/style.css`):** "Did pay keep up with prices?" sits in the country profile and in Your Country. One sentence gives the answer, a chart shows pay as received and pay at the prices of the last year, and a table holds the numbers. In Indonesia average pay rose 17.6% from 2017 to 2024 while prices rose 21.5%, so purchasing power fell 3.2%.
- **Data (`scripts/build_data.py`):** the figures come from the ILOSTAT pay panel and the World Bank price index that were already in the repository. Each country uses one survey with at least five years of data and gaps of two years at most.
- **Breaks in a survey (`scripts/build_data.py`):** a series is split where purchasing power jumps by more than 25% in a year without high inflation. German pay, for example, appears to rise 47% in 2020 because the survey changed. Later years are then left out, and the card says so.
- **Countries without a chart (`assets/js/app.js`):** the card explains why. Hungary, Poland, Sweden and others report pay in euros instead of their own currency, and some countries have too few years.
- **SaMi (`assets/js/bot.js`):** the assistant receives the same three figures for a country.
- **Checks and docs (`scripts/check_data.py`, `README.md`, `docs/README.id.md`):** the data check covers the new series, `pay_history.csv` can be downloaded, and the method, glossary and both READMEs explain the calculation.

<details><summary>Changed files (15)</summary>

- `M` `README.md` — the new card and its method
- `M` `assets/css/style.css` — lines and legend of the chart
- `M` `assets/js/app.js` — the card, the method text and the download
- `M` `assets/js/bot.js` — the figures for SaMi
- `M` `assets/js/model.js` — change in pay, prices and purchasing power
- `M` `data/data.js` — generated, only the build date changed
- `M` `data/detail.js` — generated, with the new series
- `M` `data/export/dataset.json` — generated, with the new series
- `A` `data/export/pay_history.csv` — generated, pay by year for 61 countries
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — the new card and its method
- `M` `scripts/build_data.py` — builds the series
- `M` `scripts/check_data.py` — checks the series
- `M` `scripts/method_content.py` — glossary entry

</details>

---

## `49175b0` (2026-12-23): Give every situation its own cursor

The website used the plain system cursor everywhere. It now has 13 cursors in the style of the logo, and each one tells what a click or a drag will do at that spot.

### What changed

- **Cursors (`assets/css/style.css`):** an arrow for the page, a hand for buttons and links, an arrow with a leaf for tabs and switches, a magnifier for rows that open details, a target for chart points, two arrows for sorting and for sliders, a slanted bar for text, a stop sign for disabled buttons, and an arrow with a small globe while the page works.
- **On the globe (`assets/css/style.css`):** a globe with four arrows shows that it can be turned, a globe with a ribbon appears while turning, and a map pin appears over a country that can be picked.
- **Fallback (`assets/css/style.css`):** every cursor names the system cursor as a backup. Touch screens and high contrast mode keep the system cursors.
- **Dropdown lists (`assets/css/style.css`):** an open list is now drawn by the page instead of the operating system, so the cursor no longer changes back over it. It also follows the light and dark theme. This works in browsers that support customizable selects; other browsers and touch screens keep the system list.
- **Same cursors elsewhere (`assets/css/landing.css`, `assets/js/bot.js`):** the home page and the SaMi chat use the same set. No image files were added; the drawings add about 1.6 KB to the compressed style sheet.

### Changed files (5)

- `M` `assets/css/landing.css` — use the new cursors
- `M` `assets/css/style.css` — 13 cursors, where each one applies, and the dropdown lists
- `M` `assets/js/bot.js` — use the new cursors in the chat
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one

---

## `bfa7fa4` (2026-12-23): Give World Salary Map its own logo

The browser tab showed SaMi, the assistant, and the page header still used a plain wireframe globe. The site now has one logo of its own, used in both places.

### What changed

- **Logo (`index.html`, `dashboard/index.html`, `assets/css/style.css`):** a folded map in the shape of a W stands in front of a rising globe. Its right arm is taller, like the raised countries on the 3D globe. There is no money symbol in it. SaMi stays the face of the assistant.
- **Favicon (`assets/img/favicon.png`, `assets/img/apple-touch-icon.png`):** the same logo for the browser tab and the phone home screen. The W stays readable at 16 pixels.
- **Link preview and screenshots (`assets/social-preview.jpg`, `docs/`):** taken again with the new logo.
- **Changelog:** the commit hashes of #22 and #23 are filled in.

<details><summary>Changed files (10)</summary>

- `M` `assets/css/style.css` — remove the colors of the old logo
- `M` `assets/img/apple-touch-icon.png` — new logo
- `M` `assets/img/favicon.png` — new logo
- `M` `assets/social-preview.jpg` — link preview with the new logo
- `M` `dashboard/index.html` — new logo in the header
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/screenshot-en.png` — new dashboard screenshot
- `M` `docs/screenshot.png` — new dashboard screenshot in Indonesian
- `M` `index.html` — new logo in the header

</details>

---

## `4197de8` (2026-12-23): Respond faster to clicks and download less data

A click on a tab waited until the whole new page was built, which took up to 1.3 seconds on a slow device. The dashboard also downloaded data that most visits never open. This change answers the click first, builds the page after it, and cuts the first download from 809 to 590 KB on the dashboard and from 514 to 410 KB on the home page. No figure and no section is removed.

### What changed

- **Clicks (`assets/js/app.js`):** the tab, period, currency and country controls change on the next frame, and the content follows right after. On a test with a processor slowed down four times, a tab click went from 224 to 1,304 ms down to 56 to 104 ms.
- **Long table (`assets/js/app.js`):** the Occupations tab shows its first 40 rows at once and adds the rest in small steps, so the page stays usable meanwhile.
- **Shorter motion (`assets/css/style.css`):** entrance effects take 160 to 260 ms instead of up to 830 ms. Phones no longer wait for a possible second tap.
- **Smaller data files (`scripts/build_data.py`, `data/data.js`):** the outlook table is stored by column and rebuilt in the browser. `check_data.py` confirms that the result equals the published dataset. `data.js` went from 211 to 161 KB compressed.
- **Data on demand (`data/history.js`, `data/detail.js`):** employment history and task examples are downloaded when a job panel is opened for the first time.
- **Smaller D3 (`assets/vendor/d3-subset.min.js`):** the file holds only the 19 D3 functions this site uses, 29 instead of 92 KB compressed. The rebuild command is in its first lines.
- **Background globe (`assets/js/globe.js`, `assets/js/app.js`):** it turns along when the main globe is dragged or moved with the arrow keys, and keeps its size when the main globe is zoomed.

<details><summary>Changed files (15)</summary>

- `M` `assets/css/style.css` — shorter motion, no double-tap wait
- `M` `assets/js/app.js` — answer clicks first, table in steps, load history on demand
- `M` `assets/js/globe.js` — report turns made by the visitor
- `A` `assets/vendor/d3-subset.min.js` — the 19 D3 functions in use
- `D` `assets/vendor/d3.v7.min.js` — replaced by the subset
- `M` `dashboard/index.html` — new D3 file, no history file at start
- `M` `data/data.js` — rebuilt, same values
- `M` `data/detail.js` — rebuilt without task examples
- `M` `data/history.js` — rebuilt with task examples
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `index.html` — new D3 file
- `M` `scripts/build_data.py` — write the smaller layout
- `M` `scripts/check_data.py` — check all three files together
- `M` `scripts/make_standalone.py` — include the history file directly

</details>

---

## `240f198` (2026-12-23): Meet SaMi and give every tab a designed icon

The assistant had a plain robot icon and a different name in each language. It is now SaMi (Salary Map Intelligence), a small smiling world with a coin on its head. The tab icons now come from a professional icon set with the same dark outline and flat colors, so the dock looks like one family.

### What changed

- **SaMi (`assets/js/bot.js`, `assets/img/sami-160.webp`):** the mascot appears in the dock, on the home page button, in the greeting and at the top of the chat. The button, title, reply label and greeting use the same name in Indonesian and English.
- **Tab icons (`dashboard/index.html`, `assets/css/style.css`):** eight icons from Streamline Ultimate Color (CC BY 4.0), each matched to its tab: a flask for Method and a home pin for Your Country, for example. In the dark theme they get a thin light edge. The license note is in `assets/vendor/LICENSE-streamline.txt`.
- **Favicon (`index.html`, `dashboard/index.html`, `assets/img/`):** the browser tab and the phone home screen now show SaMi.
- **AI service (`worker/worker.js`):** the instructions now call the assistant SaMi. This takes effect only after the Worker is deployed again.
- **Single-file version (`scripts/make_standalone.py`):** the mascot is embedded, so the icon also shows without the image folder.
- **READMEs:** a short "Meet SaMi" section explains what it answers, where questions go and what happens without the AI service.

<details><summary>Changed files (16)</summary>

- `M` `README.md` — introduce SaMi
- `M` `assets/css/style.css` — icon sizes and the light edge in the dark theme
- `A` `assets/img/apple-touch-icon.png` — phone home screen icon
- `A` `assets/img/favicon.png` — browser tab icon, 64 pixels
- `A` `assets/img/sami-160.webp` — the SaMi mascot, 160 pixels, 9 KB
- `M` `assets/js/bot.js` — name, mascot and greetings in both languages
- `A` `assets/vendor/LICENSE-streamline.txt` — source and license of the tab icons
- `M` `dashboard/index.html` — eight new tab icons and the favicon
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — the same change in Indonesian
- `M` `docs/screenshot-en.png` — new dashboard screenshot
- `M` `docs/screenshot.png` — new dashboard screenshot in Indonesian
- `M` `index.html` — new favicon
- `M` `scripts/make_standalone.py` — embed the mascot and favicon in the single-file version
- `M` `worker/worker.js` — use the name SaMi in the instructions

</details>

---

## `3e8d90c` (2026-12-23): Make the dock smaller and calm the background globe

After using the new navigation, four details needed work. The dock was too tall, the open tab changed color without any link to the previous one, the background globe turned on every letter typed, and the AI 2029 section menu floated on top of the text.

### What changed

- **Smaller dock (`assets/css/style.css`):** icons went from 44 to 34 pixels and the whole dock from 69 to 55 pixels high. The icons still stand above the bar, and every tab is still larger than 44 by 44 pixels.
- **Sliding highlight (`dashboard/index.html`, `assets/js/app.js`, `assets/css/style.css`):** one colored cell now slides from the old tab to the new one. With reduced motion it moves at once.
- **Calmer globe (`assets/js/app.js`):** the background globe no longer reacts while a name is being typed in quick search. It turns only after a country is chosen with Enter, a click or the filters.
- **Section menu (`assets/css/style.css`):** the menu on the AI 2029 tab scrolls away with the page instead of covering the text.
- **Assistant on the home page (`assets/js/bot.js`, `assets/css/landing.css`):** the button is now only the assistant icon from the dock, at the bottom center. Its name appears on hover and is read by screen readers, and the chat panel opens in the center.
- **Changelog:** the commit hashes of pull requests #16 to #20 are filled in.

<details><summary>Changed files (11)</summary>

- `M` `README.md` — the background globe follows the chosen country
- `M` `assets/css/landing.css` — room for the assistant icon under the footer
- `M` `assets/css/style.css` — smaller dock, sliding highlight, section menu that scrolls away
- `M` `assets/js/app.js` — place the highlight, globe follows only the chosen region
- `M` `assets/js/bot.js` — icon-only button and centered panel on the home page
- `M` `dashboard/index.html` — one element for the highlight
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the same change in Indonesian
- `M` `docs/screenshot-en.png` — new dashboard screenshot
- `M` `docs/screenshot.png` — new dashboard screenshot in Indonesian

</details>

---

## `f3eac1e` (2026-12-23): Show a blurred globe behind the dashboard

The 3D globe was only visible on the Overview tab. A second, blurred globe now sits behind every dashboard tab. It turns to the selected country or continent, and to the country being typed in quick search, with the same turning and rising motion as the main globe.

### What changed

- **Background globe (`assets/js/globe.js`, `assets/js/app.js`):** the page reuses the globe code and the country shapes it has already built. The background version has a low resolution, takes no clicks or keyboard focus, and is hidden from screen readers.
- **Follows the search (`assets/js/app.js`):** typing a country name turns the globe to that country and lights it up in lime. Closing the list turns it back to the selected country.
- **Light on the device (`assets/js/globe.js`):** it starts after the page is ready and draws only while something moves. With reduced motion it jumps to the country without turning. Without WebGL2, and in print, there is no background globe.
- **Readable text (`assets/css/style.css`):** the land is faded, and the secondary text and link colors are a little stronger. In the lightest and darkest spots of the globe, secondary text and links on the page keep a contrast of at least 4.5 to 1. Content boxes in the light theme let slightly more of the background through.
- **Shared map colors (`assets/js/app.js`):** the color, height and aiming rules of the main globe moved into two functions that both globes use.

<details><summary>Changed files (9)</summary>

- `M` `README.md` — mention the background globe
- `M` `assets/css/style.css` — background globe styles, stronger secondary text and links
- `M` `assets/js/app.js` — start the background globe and point it at the region or search result
- `M` `assets/js/globe.js` — background option and shared country shapes
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — the same change in Indonesian
- `M` `docs/screenshot-en.png` — new dashboard screenshot
- `M` `docs/screenshot.png` — new dashboard screenshot in Indonesian

</details>

---

## `a418576` (2026-12-23): Move quick search into the floating navigation

Quick search opens any occupation, country or sector, but it sat in the filter box and scrolled away with it. It now lives in the floating navigation, so it is within reach anywhere on the page.

### What changed

- **Search in the navigation (`dashboard/index.html`, `assets/css/style.css`):** the field sits between the logo and the buttons, with only its own frame around it. The frame stays because a search field without an edge is hard to recognize.
- **Phones (`assets/css/style.css`):** the field shrinks to a button with a magnifying glass. Tapping it opens the field across the full width of the bar.
- **Fast typing (`assets/js/app.js`):** pressing Enter right after typing did nothing, or opened a result for the previous text, because the list updates 90 ms later. Enter now searches the current text first.
- **Enter on a table row (`assets/js/app.js`):** opening an occupation row with the keyboard closed its panel again at once, because the same key press also reached the close button. This works now.
- **Result list (`assets/js/app.js`):** moving through the results with the arrow keys scrolls only the list, and the list closes when the field loses focus.
- **Smaller filter box (`assets/css/style.css`):** the data-year note moved into the space the search field left, so the box is one row shorter on wide screens. Two texts that pointed to the "top bar" now say "filter box".

### Changed files (5)

- `M` `assets/css/style.css` — search field in the navigation, phone version, shorter filter box
- `M` `assets/js/app.js` — two Enter fixes, list scrolling and closing, two texts
- `M` `dashboard/index.html` — move the search field into the header
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry

---

## `777818b` (2026-12-23): Remove the box around the top navigation

With both bars floating, their full-width boxes covered a strip of the page all the time. The navigation now has no box: the logo, the language switch and the buttons float separately, and the page stays visible and clickable between them.

### What changed

- **Separate pieces (`assets/css/style.css`, `index.html`, `dashboard/index.html`):** the logo and the language switch keep the rounded navigation shape, and the buttons keep the slanted button shape. Each has a nearly solid background and a soft shadow, so it stays readable over any chart.
- **Soft fade at the top (`assets/css/style.css`):** the page fades out behind the navigation, as it already does behind the dock.
- **Phones (`assets/css/style.css`, `assets/css/landing.css`):** the dashboard logo shows only its mark on narrow screens, as on the home page, so the title no longer wraps. The shared rules moved into one place.

### Changed files (6)

- `M` `assets/css/landing.css` — drop the rules for the home page box
- `M` `assets/css/style.css` — navigation without a box, shared by both pages
- `M` `dashboard/index.html` — remove the box and ghost button classes
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `index.html` — the same change on the home page

---

## `ae27305` (2026-12-23): Keep the dashboard bar in view while scrolling

The home page bar already stayed at the top while scrolling, but the dashboard bar scrolled away. The language, link and theme controls were only reachable from the top of the page. The dashboard bar now floats too.

### What changed

- **Floating bar (`assets/css/style.css`):** the bar stays 12 pixels below the top of the window. The section menu on the AI 2029 tab stops right under it. Both bars now have a nearly solid background, so charts no longer show through the text.
- **Nothing hides behind the bars (`assets/css/style.css`):** jumping to a section, or moving through the page with the keyboard, now stops below the top bar and above the dock.
- **Short screens (`assets/css/style.css`, `assets/css/landing.css`):** on a phone held sideways the top bar scrolls with the page on both pages, because it would take a fifth of the height.

### Changed files (4)

- `M` `assets/css/landing.css` — let the home page bar scroll away on short screens
- `M` `assets/css/style.css` — sticky dashboard bar, scroll offsets, solid bar background
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry

---

## `10e231b` (2026-12-23): Move the tabs and the assistant into a dock at the bottom

The tab rail on the right took 96 pixels of every dashboard row, and the assistant button floated separately in the corner. Both now sit in one dock at the bottom of the screen. Its layout follows the menu of a game lobby: each icon is larger than the bar and stands slightly above its top edge.

### What changed

- **One dock (`dashboard/index.html`, `assets/css/style.css`):** eight tabs and the assistant share a floating bar at the bottom center. The content column uses the full page width again. The open tab gets a filled cell and its icon rises a little.
- **New icons (`dashboard/index.html`, `assets/js/bot.js`):** nine two-tone icons drawn for this site as inline SVG, colored from the existing cyan, lime and navy palette. No image files were added.
- **Assistant in the dock (`assets/js/bot.js`):** the button opens and closes the same chat panel, and the panel, the hint and the status message now appear above the dock. The home page keeps its own assistant button.
- **Phones (`assets/css/style.css`, `assets/js/app.js`):** the tab row scrolls sideways, the assistant stays at the right edge, and the open or focused tab is always scrolled into view.
- **Assistant details (`assets/js/bot.js`, `assets/css/landing.css`):** with a job panel open on top, Escape no longer closes the assistant behind it too. On phones the floating button no longer covers the last footer link on the home page.

<details><summary>Changed files (11)</summary>

- `M` `README.md` — describe the dock
- `M` `assets/css/landing.css` — more room under the home page footer on phones
- `M` `assets/css/style.css` — replace the rail rules with the dock, make the page one column
- `M` `assets/js/app.js` — scroll the open or focused tab into view
- `M` `assets/js/bot.js` — put the assistant button in the dock on the dashboard, move its panel above it
- `M` `dashboard/index.html` — dock markup and the new tab icons
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — the same change in Indonesian
- `M` `docs/screenshot-en.png` — new dashboard screenshot
- `M` `docs/screenshot.png` — new dashboard screenshot in Indonesian

</details>

---

## `0181454` (2026-12-23): Slant content boxes and round the tabs and navigation

Every box had the same rounded rectangle, so content, controls and navigation looked alike. Content boxes, buttons and input fields are now parallelograms, while tabs and navigation have two strongly rounded opposite corners. Text and charts inside stay upright.

### What changed

- **Slanted boxes (`assets/css/style.css`, `assets/css/landing.css`):** One rule draws the slanted frame behind the content. It covers cards, tables, notes, buttons, input fields, labels, tooltips and the job panel. The sideways shift is the same for every box in a size group, so a tall box takes no more room than a short one. On phones the shift is halved. Chart bars keep their shape, because their length carries data.
- **Tabs and navigation (`assets/css/style.css`):** The tab rail, top bar, section buttons in **AI 2029** and switches such as **Monthly** and **Yearly** curve strongly at the top left and bottom right.
- **Box height (`assets/js/model.js`):** The page measures boxes whose height changes and passes the value to the stylesheet. Browsers without this support show upright boxes.
- **Search results and job panel (`assets/js/app.js`, `dashboard/index.html`):** Both now scroll inside their frame. The result list is wider and no longer lets the page show through.
- **Salary Assistant (`assets/js/bot.js`):** The window, messages, suggestions and buttons use the same shapes and colours.
- **Home page (`assets/css/landing.css`):** The list of occupations most exposed to AI spans the page. Beside two other cards it left a large empty area in countries with a short list.
- **Very narrow screens (`assets/css/style.css`, `assets/css/landing.css`):** At 320 px the top bar of the home page and the currency switch no longer overflow.

<details><summary>Changed files (14)</summary>

- `M` `README.md` — image description matches the new look
- `M` `assets/css/landing.css` — slanted cards, rounded top bar, full-width occupation list, 320 px fix
- `M` `assets/css/style.css` — shape rule and its size groups, rounded tabs and navigation, spacing that follows the slant; unused rules removed
- `M` `assets/js/app.js` — frames for select and input fields, scroll area in the job panel, frame around the **Jobs** table
- `M` `assets/js/bot.js` — assistant uses the shared shapes
- `M` `assets/js/model.js` — measures boxes whose height changes
- `M` `assets/social-preview.jpg` — link preview retaken
- `M` `dashboard/index.html` — frames for the top filters, scroll areas for search results and the job panel
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `docs/README.id.md` — image description matches the new look
- `M` `docs/screenshot-en.png` — retaken
- `M` `docs/screenshot.png` — retaken
- `M` `index.html` — home page cards use the slanted frame

</details>

---

## `c3dfb15` (2026-12-23): Keep button text readable on hover and remove empty chart space

Pointing at a main button, such as **Open dashboard**, made its text disappear in both themes, because the background changed and the text colour did not. Short charts next to long ones also left large empty areas, up to 580 px in **Your Country**.

### What changed

- **Main buttons (`assets/css/style.css`):** The hover style now keeps the button's own background. Text on that colour comes from one token, `--on-data`, with a value for each theme. This fixes **Open dashboard**, the country button on the home page and the pay button in **Your Country**.
- **Example text in input fields (`assets/css/style.css`):** Every field uses the same readable grey. It was slightly too faint in the assistant and in the pay field of **Which country?** in the dark theme.
- **Empty space (`assets/js/app.js`, `assets/css/style.css`):** Pay by occupation group has 9 rows and pay by sector up to 21. Each now spans the page with its bars in two columns, in **Overview**, **Countries** and **Your Country**. The continent chart and the two media charts in **AI 2029** follow. On screens up to 1100 px wide the bars stay in one column.
- **Matching heights (`assets/js/app.js`, `assets/css/style.css`):** In **Countries**, the list around the median shows 15 occupations, like the highest-paid list beside it. For a single continent, the country list is as tall as the chart next to it.
- **Bar motion (`assets/js/model.js`):** The element helper ignored CSS variables, so all bars grew at once. They now start one after another, as intended.

### Changed files (5)

- `M` `assets/css/style.css` — `--on-data`, hover background of main buttons, placeholder colour, two-column bars, height of the country list
- `M` `assets/js/app.js` — full-width charts in four tabs, 15 occupations around the median
- `M` `assets/js/model.js` — `h()` sets CSS variables given in `style`
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one

---

## `921065a` (2026-12-22): Refine dashboard hierarchy, quick search, motion, and obsidian dark mode

The dashboard showed many boxes of equal weight, and finding one occupation meant opening the right tab first. Key figures now stand out, one search box reaches every occupation, country and sector, and the dark theme moves from indigo to near-black. The home page shares the stylesheet, so its look changes as well.

### What changed

- **Quick search (`assets/js/app.js`, `dashboard/index.html`):** A search box in the top bar finds occupations, countries and sectors from any tab. `/` or `Ctrl+K` (`Cmd+K` on a Mac) opens it, the arrow keys move through the results, Enter opens the selected or first one, and Escape closes the list. Screen readers hear the selected result.
- **Filters (`assets/js/app.js`):** **Reset** in the top bar returns to the whole world. In **Jobs**, ISCO group and education move under **More filters**, and each active filter is a chip that can be removed.
- **Shorter paths through long tabs (`assets/js/app.js`):** **AI 2029** gets five buttons that jump to its sections and stay in view while scrolling. In **Careers**, the four weight sliders open under **Customize factor weights**. The quick guide on **Overview** can be closed, and the browser remembers it.
- **Hierarchy (`assets/css/style.css`):** The main figure on **Overview** sits in one panel with its four supporting facts, and the row of key figures on other tabs becomes one band. Bar charts put the name and value above the bar, so long names have room. Headings are lighter, corners are tighter, and the globe buttons move to the left.
- **Dark theme (`assets/css/style.css`, `assets/js/model.js`, `index.html`):** The background runs from `#070B12` to `#0D1420` with translucent panels. The browser bar on phones takes the same colour on both pages.
- **Motion (`assets/js/app.js`, `assets/css/style.css`):** Sections and bars appear when a tab opens, and the main figure counts up. Changing the period or currency does not replay it. Reduced-motion settings turn it off, and printed pages show every section and full bars.

### Changed files (7)

- `M` `assets/css/style.css` — new hierarchy, bar chart layout, dark palette, search list, motion and print rules
- `M` `assets/js/app.js` — quick search, area reset, extra filters and chips, AI 2029 section buttons, collapsible weights and guide, motion on tab changes
- `M` `assets/js/model.js` — new dark colour for the browser bar
- `M` `dashboard/index.html` — search box, **Reset** button and dividers in the tab rail; new dark colour for the browser bar
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the previous one
- `M` `index.html` — new dark colour for the browser bar

---

## `81dfba2` (2026-12-22): Fix the light and dark themes and add a reset

Parts of the site ignored the active theme, and the country comparison could not be cleared in one step.

### What changed

- **Assistant:** It stayed light on a dark page when the theme came from the device, and its button and header stayed dark on a light page. It now uses the page colours.
- **Job panel:** It was translucent over a dimmed page, so it looked grey in the light theme. It is solid now.
- **Theme button:** A sun or a moon shows which theme comes next, and the label says so. It used to show a moon in both themes.
- **Follows the device:** A change of the device theme now also repaints the dashboard globe. Other open tabs switch along. The browser bar on phones takes the theme colour.
- **Nothing lost on switching:** The dashboard repaints only the map, so scroll position, opened sections and typed pay stay.
- **Reset:** A button in **Which country?** clears the occupation, area, chosen countries and typed pay, and returns to the country guessed from the time zone.
- **Less code:** One dark palette replaces two identical copies, and one function runs the button on both pages.

<details>
<summary>Changed files (12)</summary>

- `M` `README.md` — mentions the reset
- `M` `assets/css/style.css` — one dark palette instead of two copies; solid job panel; sun and moon icons
- `M` `assets/js/app.js` — repaints only the map on a theme change; reset button
- `M` `assets/js/bot.js` — takes its colours from the page
- `M` `assets/js/globe.js` — lets a reset raise the compared countries again
- `M` `assets/js/landing.js` — uses the shared theme button
- `M` `assets/js/model.js` — `bindTheme()` runs the theme button on both pages
- `M` `dashboard/index.html` — same
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the commit hash of the last four
- `M` `docs/README.id.md` — same in Indonesian
- `M` `index.html` — sets the theme before the first paint; two icons

</details>

---

## `679bcd7` (2026-12-22): Let visitors set their own ranking weights

Four presets could not express "mostly pay, a little AI". Visitors can now set the weights of the career ranking themselves.

### What changed

- **Four sliders:** Interests, pay, 2029 outlook and AI resilience. The four presets remain as starting points and move the sliders. Percentages always add up to 100.
- **Visible movement:** Jobs slide to their new place as the weights change. Each job shows how far it moved from the Balanced order.
- **Shareable:** The weights are part of the link. Unreadable or all-zero weights fall back to Balanced.
- **Accessible:** The sliders work with arrow keys. Screen readers hear the new top three after a pause, where they used to get the whole list on every change. Reduced-motion settings turn the sliding off.

### Changed files (8)

- `M` `README.md` — explains the sliders
- `M` `assets/css/style.css` — slider styles
- `M` `assets/js/app.js` — four sliders, rows that slide to their new place, change from the Balanced order
- `M` `assets/js/model.js` — `weights()` reads a preset or the visitor's own weights
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — same in Indonesian
- `M` `scripts/check_data.py` — tests own weights and broken links

---

## `679bcd7` (2026-12-22): Load the pages faster and stop the layout from jumping

The home page downloaded everything the dashboard needs, and both pages moved while loading.

### What changed

- **Smaller home page:** The page data is split in two. The home page downloads 470 KB in total instead of 627 KB (compressed).
- **Answer first:** Pay and exposure appear before the map files arrive. The globe follows.
- **No more jumping:** Space for the globe and for the dashboard tab is reserved. Layout shift falls from 0.087 to 0.004 on the home page and from 0.66 to 0.04 on the dashboard, where 0.1 or less counts as good.
- **Assistant greeting:** It waits for the first scroll. It used to cover the answer after 2.4 seconds, and it was the largest element Lighthouse measured.
- **Measured:** Lighthouse mobile simulation, median of three runs: home page 51 to 58, dashboard 38 to 63, largest element on the home page from 4.9 to 3.9 seconds. The test machine has no graphics card and draws the globe in software, so scores on real phones will differ.

<details>
<summary>Changed files (16)</summary>

- `M` `assets/css/landing.css` — reserves space for the globe
- `M` `assets/css/style.css` — reserves space for the tab
- `M` `assets/js/app.js` — the job panel adds its chart when the history arrives late
- `M` `assets/js/bot.js` — greeting appears after the first scroll; US pay read from the core data
- `M` `assets/js/landing.js` — draws the globe once its files have arrived
- `M` `dashboard/index.html` — loads the details; the employment history comes last
- `M` `data/data.js` — keeps what both pages need, 1.0 MB instead of 1.6 MB
- `A` `data/detail.js` — details that only the dashboard uses
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/CONTRIBUTING.id.md` — same in Indonesian
- `M` `docs/CONTRIBUTING.md` — names all generated data files
- `M` `index.html` — data and the answer load before the globe
- `M` `scripts/build_data.py` — splits the page data into two files
- `M` `scripts/check_data.py` — both files together must equal `dataset.json`
- `M` `scripts/make_standalone.py` — expects eleven scripts and accepts attributes

</details>

---

## `679bcd7` (2026-12-22): Raise only the selected country on the globe

Selecting a country used to raise its whole continent, which hid the choice. Now only that country rises, and the home page globe can be flattened.

### What changed

- **One country at a time:** Clicking a country raises it alone and outlines it, on the home page and on the Overview tab. The rest stay flat and keep their colour. The view tilts so the sides of the block are visible.
- **3D button on the home page:** The home page globe gets the zoom and **3D** buttons of the dashboard. **3D** raises every country or flattens them all, and the choice is remembered in the browser. A country clicked on a flat globe still rises.
- **Country comparison:** Only the countries being compared rise.
- **Height of a single country:** A country on its own gets a minimum height so that low values stay visible. Its value is on the label. Heights are proportional when several or all countries are raised.
- **Shared code:** Both pages use the same buttons from `globe.js`.

### Changed files (8)

- `M` `README.md` — explains the behaviour
- `M` `assets/css/landing.css` — places the buttons
- `M` `assets/js/app.js` — raises only the selected or compared countries and views them at an angle
- `M` `assets/js/globe.js` — raises one, several, all or no countries; the zoom and 3D buttons now live here
- `M` `assets/js/landing.js` — buttons on the home page globe, new caption
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — same in Indonesian

---

## `679bcd7` (2026-12-22): Show how stable each career recommendation is

The ranking weights are an editorial choice, so readers should see how much that choice matters. Every recommended job now shows how often it stays near the top when the weights change.

### What changed

- **Fixed:** The job panel did not open in the 109 countries on a regional reference. The employment chart added in `78c2260` tried to insert an empty element there.
- **Stability:** Each list is re-ranked under every weighting in steps of 5%, which gives 1,771 for four factors and 231 when a country has no pay data. A job shows the share in which it lands in the top 3, or the top 10 in lists of more than 20 jobs.
- **Labels:** Stable from 70%, fairly stable from 40%, otherwise "depends on weights". The number is always next to the label.
- **Replaced:** The "Strong on every priority" badge, which tested only four weightings.
- **Same answer every time:** The weightings are a fixed grid and use no random numbers. Lists of six jobs or fewer show no stability, because almost everything would reach the top 3.

### Changed files (8)

- `M` `README.md` — explains stability
- `M` `assets/css/style.css` — badge spacing
- `M` `assets/js/app.js` — shows stability in place of the old badge; Method tab text; job panel fix
- `M` `assets/js/model.js` — `weightGrid()` and a stability share for every ranked job
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hash
- `M` `docs/CHANGELOG.md` — this entry, and the hash of the previous one
- `M` `docs/README.id.md` — same in Indonesian
- `M` `scripts/check_data.py` — tests the shares for every country and priority

---

## `f061144` (2026-12-22): Compare countries for one job on the globe

The Careers tab said which job fits. It now also answers where that job pays best once local prices are counted.

### What changed

- **Which country?:** A second view in the Careers tab ranks countries for one job by purchasing power (PPP$). It shows the top five in the world or on one continent, plus up to four countries of the visitor's choice.
- **Lines on the 3D globe:** Lines grow from the starting country to each destination, above the country blocks. Clicking a country adds or removes it. The home page globe shows the same lines.
- **Matching pay:** Visitors can type their current pay to see the amount that buys as much in each country, next to the estimated pay there. The number stays in the page: it is not sent, stored or added to the link.
- **Ways in:** A **Compare countries** link sits on every recommended job, in the job panel and under the home page globe.
- **Limits on display:** Pay from before 2018 is not ranked. The page states that taxes, big-city rents and visas are left out.
- **Without WebGL2:** The flat globe draws the same lines.

<details>
<summary>Changed files (15)</summary>

- `M` `README.md` — describes the view and its limits
- `M` `assets/css/style.css` — styles for the view
- `M` `assets/js/app.js` — the **Which country?** view; `renderMap()` now serves both maps
- `M` `assets/js/globe.js` — lines between countries, several labels that hide when they collide, a view that keeps both ends in sight
- `M` `assets/js/landing.js` — lines on the home page globe and a link to the comparison
- `M` `assets/js/model.js` — `whereToWork()` and `samePower()`
- `M` `data/data.js` — rebuilt
- `M` `data/export/dataset.json` — rebuilt
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hashes
- `M` `docs/CHANGELOG.md` — this entry, and commit hashes for the last three
- `M` `docs/README.id.md` — same in Indonesian
- `M` `docs/screenshot-en.png` — retaken with the Careers tab
- `M` `docs/screenshot.png` — retaken with the Careers tab
- `M` `scripts/check_data.py` — tests the comparison for every country
- `M` `scripts/method_content.py` — one limitation

</details>

---

## `1c38b4c` (2026-12-22): Recommend careers from interests, major and country

A new **Careers** tab answers "what job could I take?" from three things: what a person likes, what they study and where they want to work.

### What changed

- **Inputs:** Up to three interests in order of preference, one of 77 majors (vocational schools included), a country, the highest level of education, and what matters most.
- **Ranking:** Interest match, pay in that country, the 2029 outlook and GenAI exposure each become a rank among all 322 jobs. The weights are 40/20/20/20 by default and are listed on the Method tab.
- **Explained results:** Every job shows its four ranks with the actual figures beside them. A badge marks jobs that stay in the top 10 under all four priorities.
- **Outside your major:** A second list shows jobs that fit the interests and come from neighbouring majors. Without a major, each job names the majors that lead to it.
- **Missing data:** Countries without pay are ranked without that factor, and the page says so. Regional outlooks are labelled.
- **Home page:** A new section leads into the tab with one interest and the current country filled in.
- **Limits:** The weights are an editorial choice. Moving from Balanced to another priority keeps 6.0 of the top 10 on average. Interest profiles, major links and education levels come from US data.

<details>
<summary>Changed files (21)</summary>

- `M` `README.md` — tab, sources, limitation, glossary, references
- `M` `assets/css/landing.css` — styles for the home page section
- `M` `assets/css/style.css` — styles for the tab; the phone tab bar shows that it scrolls
- `M` `assets/js/app.js` — the Careers tab, one method step
- `M` `assets/js/landing.js` — six links into the Careers tab
- `M` `assets/js/model.js` — `recommend()` and the published weights
- `M` `dashboard/index.html` — tab button
- `M` `data/data.js` — rebuilt
- `M` `data/export/dataset.json` — rebuilt
- `M` `data/export/sources.json` — two sources added
- `A` `data/raw/cip_soc.csv` — extract of the NCES/BLS crosswalk for the majors on the list
- `A` `data/raw/onet_interests.csv` — interest scores of 923 occupations from O*NET 30.2
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — same in Indonesian
- `M` `docs/data-credits.md` — O*NET attribution and crosswalk credit
- `M` `index.html` — new section on the home page
- `M` `scripts/build_data.py` — adds profiles, majors and two sources
- `A` `scripts/careers.py` — list of 77 majors, and the link from interests and majors to the catalogue
- `M` `scripts/check_data.py` — tests the ranking for every country and priority
- `M` `scripts/method_content.py` — limitation, glossary terms and two references

</details>

---

## `78c2260` (2026-12-22): Chart employment history next to the 2029 outlook

The 2029 outlook was a table of percentages. The job panel now also draws the survey headcounts it starts from, so readers can see whether the outlook continues or breaks the past trend.

### What changed

- **Chart:** A solid line shows workers in the job's ISCO group according to the country's survey. A dashed line leads to one outlook for 2029 with its 90% error range. The years in between are not forecast, and the caption says so.
- **Coverage:** All 92 countries with their own history. Countries on a regional reference get no line, because they have no usable survey history.
- **One survey per line:** Only the survey the forecast starts from is drawn. Surveys with different methods are not joined.
- **Access:** Hover or touch for exact values, a **Table** button for the same numbers, and a text summary for screen readers.
- **Page weight:** The history sits in its own 250 KB file that only the dashboard loads.

<details>
<summary>Changed files (12)</summary>

- `M` `README.md` — mentions the chart
- `M` `assets/css/style.css` — chart styles
- `M` `assets/js/app.js` — `historyChart()` in the job panel
- `M` `dashboard/index.html` — loads the history file; the home page does not
- `A` `data/history.js` — survey headcounts behind each local forecast, built from the two employment panels
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian
- `M` `docs/CHANGELOG.md` — this entry
- `M` `docs/README.id.md` — same in Indonesian
- `M` `scripts/build_data.py` — writes `data/history.js`
- `M` `scripts/check_data.py` — the last point of every line must equal the survey value the forecast starts from
- `M` `scripts/forecast_model.py` — `history()` picks the survey each forecast starts from
- `M` `scripts/make_standalone.py` — expects ten scripts

</details>

---

## `4f3b314` (2026-12-22): Add a link preview and automatic checks

Links to the site now show a picture when shared, and GitHub checks the data on every pull request.

### What changed

- **Link preview:** Both pages carry Open Graph and Twitter card tags that point to one image of the globe. Chat apps showed only text before.
- **Automatic checks:** A GitHub Actions workflow compares raw files with their checksums, rebuilds the data, stops if the committed files differ from the build, then runs `check_data.py` and a syntax check of the scripts.

### Changed files (8)

- `A` `.github/workflows/check-data.yml` — rebuilds the data and runs the three checks on every pull request and on main
- `A` `assets/social-preview.jpg` — 1200 × 630 image of the home page globe
- `M` `dashboard/index.html` — link preview tags
- `M` `docs/CHANGELOG.id.md` — this entry in Indonesian, and the same hashes
- `M` `docs/CHANGELOG.md` — this entry, and commit hashes for the last three
- `M` `docs/CONTRIBUTING.id.md` — same note in Indonesian
- `M` `docs/CONTRIBUTING.md` — notes that the checks run on every pull request
- `M` `index.html` — link preview tags

---

## `61ff989` (2026-12-22): Show pay as country height on a 3D globe

The flat-shaded globe is replaced by a real 3D one. Every country is a block whose height is proportional to its value, on both the home page and the dashboard.

### What changed

- **3D globe (`assets/js/globe.js`):** Drawn with WebGL2 and no 3D library. The only new dependency is earcut (10 KB). Blocks rise when the globe first appears and move smoothly to new values when the measure, job, currency or theme changes.
- **Home page:** The globe shows estimated pay for the chosen job, so changing the job reshapes the map. A label marks the selected country and its pay.
- **Controls:** Dragging keeps some momentum. Two fingers rotate and zoom. Vertical swipes on a phone scroll the page instead of getting stuck on the globe. Ctrl + scroll zooms, and the **3D** button turns heights off.
- **Keyboard and screen readers:** Arrows rotate, plus and minus zoom, and Enter selects the country under the aim. Its name and value are read out. The map could not be operated by keyboard before.
- **Performance and fallback:** The globe draws only when something changes and it is on screen. Browsers without WebGL2 get a flat SVG globe with the same controls, and reduced-motion settings are respected.

<details>
<summary>Changed files (17)</summary>

- `M` `README.md` — How to use the globe
- `M` `assets/css/landing.css` — Globe size and caption
- `M` `assets/css/style.css` — Globe, country label and aim styles, unused map styles removed
- `M` `assets/js/app.js` — One globe per session, 3D button, hover through the globe
- `M` `assets/js/globe.js` — WebGL2 renderer, SVG fallback and shared controls
- `M` `assets/js/landing.js` — Globe follows the chosen job
- `M` `assets/js/model.js` — Hold the shared colour ramp
- `A` `assets/vendor/LICENSE-earcut.txt` — ISC licence
- `A` `assets/vendor/earcut.min.js` — earcut 3.2.5, splits country shapes into triangles (10 KB)
- `M` `dashboard/index.html` — Load earcut
- `M` `docs/CHANGELOG.id.md` — Record this change in Indonesian
- `M` `docs/CHANGELOG.md` — Record this change
- `M` `docs/README.id.md` — How to use the globe in Indonesian
- `M` `docs/screenshot-en.png` — New English screenshot
- `M` `docs/screenshot.png` — New Indonesian screenshot
- `M` `index.html` — Figure and caption for the globe, load earcut
- `M` `scripts/make_standalone.py` — Expect nine scripts

</details>

---

## `f76e9d5` (2026-12-22): Give every country a consistent 2029 outlook

The 2029 outlook now covers every country and no longer contradicts itself. Pay data grow from 163 to 168 countries, and the catalogue lists all 193 UN members, with a reason wherever pay is missing.

### What changed

- **One forecast per group (`scripts/train_models.py`):** The expected change and the chance of a decline came from two unrelated models, and 291 of 3,010 rows disagreed about the direction. Both now come from one distribution that averages Ridge and logistic regression. No row disagrees, and error and Brier score are slightly better than before.
- **Regional reference:** 109 countries without a usable survey history get an outlook from the same group in similar countries. It was tested on countries hidden from the model (AUC 0.625, Brier 0.232) and is labelled wherever it appears. The both-signals filter ignores it.
- **Error ranges:** Ranges vary by group and are widened until they hold 90% of the test cases. Ranges set from training data alone held 86.4%.
- **More pay data (`data/raw/pay_additions.csv`):** Added Palestine, Sierra Leone, Zimbabwe, the United Arab Emirates, Taiwan and Belarus.
- **Faulty records:** Annual pay is compared with GDP per capita. Liberia, shown at 23 times GDP per capita, is withdrawn, and Madagascar stays out for the same reason.
- **Occupation pay test:** Predicting UK pay from the US factor, and the reverse, gives a median error of about 13%. This is the first accuracy figure for single occupations.
- **Dashboard and home page:** Every country can be selected on the map and in the lists. Jobs that fall back to a wider ISCO group say so.

<details>
<summary>Changed files (31)</summary>

- `M` `README.md` — New coverage, results and test table
- `M` `assets/css/style.css` — Space around tables in the Method tab
- `M` `assets/js/app.js` — Every country selectable, outlook source labels, new diagnostics
- `M` `assets/js/bot.js` — Counts from the data, label regional references, read country codes only in capitals
- `M` `assets/js/landing.js` — Explain missing pay and regional references
- `M` `assets/js/model.js` — Fall back to the regional reference, explain missing pay
- `M` `dashboard/index.html` — Country count in the page description
- `M` `data/data.js` — Rebuilt
- `M` `data/export/calibration.csv` — Combined forecast and regional reference
- `M` `data/export/countries.csv` — 19 more countries
- `M` `data/export/country_exposure.csv` — Exposure for the added countries
- `M` `data/export/country_sectors.csv` — Without Liberia, shorter English names
- `M` `data/export/data_quality.csv` — Reason for missing pay and outlook source
- `M` `data/export/dataset.json` — Rebuilt
- `M` `data/export/group_model.json` — Refit without two faulty records, rounded
- `M` `data/export/imputation_errors.csv` — Refit
- `M` `data/export/monthly_pay_usd.csv` — Pay for the added countries
- `M` `data/export/outlook_2029.csv` — Combined forecasts and the regional reference
- `M` `data/export/sources.json` — Two national sources
- `M` `data/export/validation.json` — New metrics with ranges
- `A` `data/raw/pay_additions.csv` — Official pay for six countries, with rates and links
- `M` `docs/CHANGELOG.id.md` — Record this change in Indonesian
- `M` `docs/CHANGELOG.md` — Record this change
- `M` `docs/README.id.md` — The same changes in Indonesian
- `M` `docs/data-credits.md` — Credit the added pay sources
- `M` `index.html` — Country count in the page description
- `M` `scripts/build_data.py` — Added pay, plausibility check, full country list, pay transfer test
- `M` `scripts/check_data.py` — Check coverage, consistency and the outlook source
- `M` `scripts/forecast_model.py` — Attach the regional reference where no history exists
- `M` `scripts/method_content.py` — Reference, glossary and limitation for the new method
- `M` `scripts/train_models.py` — One combined distribution and the regional reference

</details>

---

## `d80c282` (2026-12-22): Share helpers and correct misleading labels

One set of helper functions now serves the dashboard, the home page and the assistant. Unused code and data are gone, exports are in English, and several labels that could mislead readers are corrected.

### What changed

- **Shared helpers (`assets/js/model.js`):** The element builder, median, text normalisation, saved language, and country, job, sector and continent names were written two or three times. They now live in `window.WSM`.
- **Unused code and data:** Removed two chart functions, their styles, two unused colour tokens, 1,496 ILO regional aggregate rows that every model skipped, and the O*NET file that no script read. The refit gives the same results as before.
- **Home page:** The 2029 badge now marks the employment outlook. It used to sit on the GenAI score, which describes tasks today. The exposure list is titled as a list of occupations.
- **Dashboard:** Scatter plot colours follow the technical risk class shown in its table. The Indonesian source line names ILOSTAT, as the English one does. US jobs explain why the ILO group outlook differs from the BLS projection.
- **Exports (`data/export/*.csv`):** Column names and values are in English, with Indonesian names kept in `name_id`. The jobs CSV download uses the same English header in both languages.
- **Assistant (`assets/js/bot.js`, `worker/worker.js`):** The panel says that questions go to an AI service before the first question. English answers no longer contain Indonesian words, the assistant no longer covers the job panel, and the Worker rejects requests without an `Origin` header.

<details>
<summary>Changed files (29)</summary>

- `M` `README.md` — Correct the note on three unmatched jobs
- `M` `assets/css/landing.css` — Layout for the GenAI meter and the 2029 line
- `M` `assets/css/style.css` — Drop styles and colour tokens nothing uses
- `M` `assets/js/app.js` — Use the shared helpers, correct labels, English CSV header
- `M` `assets/js/bot.js` — Shared helpers, data notice, English wording, hidden behind the job panel
- `M` `assets/js/landing.js` — Use the shared helpers and the new outlook line
- `M` `assets/js/model.js` — Hold the helpers all three scripts share
- `M` `data/data.js` — Rebuilt
- `M` `data/export/automation_risk.csv` — English columns and values
- `M` `data/export/countries.csv` — English columns and values
- `M` `data/export/country_sectors.csv` — English columns and values
- `M` `data/export/data_quality.csv` — English flags
- `M` `data/export/dataset.json` — Rebuilt
- `M` `data/export/media_claims.csv` — English columns and stance codes
- `M` `data/export/monthly_pay_usd.csv` — `imputed_group` and `US+UK` codes
- `M` `data/export/occupations.csv` — English columns and values
- `M` `data/export/sector_evidence.csv` — English columns and values
- `M` `data/export/sources.json` — Without the unused O*NET entry
- `M` `data/raw/major_employment_panel.csv` — Countries only
- `D` `data/raw/onet_work_context.csv` — Not read by any script
- `M` `docs/CHANGELOG.id.md` — Backfill `b45b02d` and record this change in Indonesian
- `M` `docs/CHANGELOG.md` — Backfill `b45b02d` and record this change
- `M` `docs/README.id.md` — Correct the note on three unmatched jobs
- `M` `index.html` — Move the 2029 badge to the outlook line
- `M` `scripts/build_data.py` — English exports, sources defined once
- `M` `scripts/check_data.py` — Follow the renamed method code
- `M` `scripts/import_evidence.py` — Skip ILO regional aggregates on import
- `M` `scripts/train_models.py` — Drop the aggregate filter it no longer needs
- `M` `worker/worker.js` — Require an `Origin` header and keep coverage counts out of the prompt

</details>

---

## `b45b02d` (2026-12-21): Fix UMP and US pay field names in Salary Assistant context builder

Fixed a property-name mismatch in `assets/js/bot.js` where `D.indonesia.ump` entries were read with `.p`/`.v` instead of `.prov`/`.ump` (causing `buildContext` to throw and fall back to local mode before reaching the Cloudflare Worker) and `o.us.m` was read instead of `o.us.mean / 12`.

### Changed files (3)

- `M` `assets/js/bot.js` — Read `prov`/`ump` from `D.indonesia.ump` and `o.us.mean / 12` for monthly US pay
- `M` `docs/CHANGELOG.id.md` — Backfill `79c1111` and `3dddb8e` and record this fix in Indonesian
- `M` `docs/CHANGELOG.md` — Backfill `79c1111` and `3dddb8e` and record this fix

---

## `3dddb8e` (2026-12-21): Configure Cloudflare Worker URL for assistant

Connected `assets/js/bot.js` to the deployed Cloudflare Worker endpoint (`WORKER_URL`).

### Changed files (1)

- `M` `assets/js/bot.js` — Set `WORKER_URL` to the deployed `world-salary-bot` Cloudflare Worker

---

## `79c1111` (2026-12-21): Add hybrid Salary Assistant and Cloudflare Worker proxy

Added a bilingual hybrid data assistant ("Salary Assistant" / "Asisten Gaji") to both the home page and the dashboard, backed by an optional Cloudflare Worker proxy (Gemini primary with Groq failover) and an automatic offline local fallback engine.

### What changed

- **Hybrid data assistant (`assets/js/bot.js`):** Floating launcher, greeting nudge, bilingual chat dialog, and suggestion chips styled in the Midnight Cyan glassmorphism theme (light and dark modes, positioned clear of the right rail and mobile bottom bar). Builds dynamic context directly from `window.DASHBOARD_DATA` and `window.WSM` so occupation pay, GenAI task exposure, 2029 outlooks, country comparisons, and Indonesia 2027 UMP stay within the Worker context limit, and runs 100% locally when `WORKER_URL` is empty.
- **Cloudflare Worker proxy (`worker/worker.js`, `worker/wrangler.toml`):** CORS-restricted, rate-limited Worker allowing both `gregopradana-ship-it.github.io` and `febrianggi.github.io` (plus localhost) to query Gemini (`gemini-3.5-flash-lite` with fallbacks) and Groq (`llama-3.3-70b-versatile`) without exposing API keys.
- **Page integration and standalone build (`index.html`, `dashboard/index.html`, `scripts/make_standalone.py`):** Loaded `assets/js/bot.js` on the home page and dashboard, and updated the expected inline script count in `scripts/make_standalone.py` from 7 to 8.

### Changed files (8)

- `A` `assets/js/bot.js` — Bilingual hybrid AI + local fallback Salary Assistant widget
- `A` `worker/worker.js` — Cloudflare Worker proxy (Gemini primary, Groq failover)
- `A` `worker/wrangler.toml` — Wrangler deployment config for `world-salary-bot`
- `M` `dashboard/index.html` — Load `../assets/js/bot.js`
- `M` `docs/CHANGELOG.id.md` — Backfill `9739719` and record this change in Indonesian
- `M` `docs/CHANGELOG.md` — Backfill `9739719` and record this change
- `M` `index.html` — Load `assets/js/bot.js` on the home page
- `M` `scripts/make_standalone.py` — Update expected `<script src>` count from 7 to 8 for standalone HTML build

---

## `9739719` (2026-12-16): Manage files location

Moved `README.id.md`, `CHANGELOG*.md`, and `CONTRIBUTING*.md` into `docs/`, updating footer changelog links in `index.html` and `assets/js/landing.js` as well as relative documentation links.

### Changed files (8)

- `M` `README.md` — Updated relative links and repository structure
- `M` `assets/js/landing.js` — Updated asset, script, or document paths to the new locations
- `R` `CHANGELOG.id.md` -> `docs/CHANGELOG.id.md` — Moved from `CHANGELOG.id.md` to `docs/CHANGELOG.id.md`
- `R` `CHANGELOG.md` -> `docs/CHANGELOG.md` — Moved from `CHANGELOG.md` to `docs/CHANGELOG.md`
- `R` `CONTRIBUTING.id.md` -> `docs/CONTRIBUTING.id.md` — Moved from `CONTRIBUTING.id.md` to `docs/CONTRIBUTING.id.md`
- `R` `CONTRIBUTING.md` -> `docs/CONTRIBUTING.md` — Moved from `CONTRIBUTING.md` to `docs/CONTRIBUTING.md`
- `R` `README.id.md` -> `docs/README.id.md` — Moved from `README.id.md` to `docs/README.id.md`
- `M` `index.html` — Updated asset, script, or document paths to the new locations

---

## `1296862` (2026-12-16): Separate AI task exposure from employment forecasts

Readers can now see which tasks GenAI could perform and whether employment in a local occupation group could fall by 2029. The dashboard shows the limits of these estimates and where pay figures come from.

### What changed

- **AI and work.** `app.js` and `forecast_model.py` combine task descriptions, separate worker counts and shares, and explain how changing the thresholds affects the results.
- **Pay and evidence.** `build_data.py` tracks reference years and missing values. The website and standalone downloads use English filenames in both languages.
- **Validation.** `train_models.py` tests forecasts against later years and compares five imputation methods on held-out countries. `check_data.py` compares the browser calculations with the exported data.

<details><summary>Changed files (57)</summary>

- `M` `.gitignore` — Exclude optional downloads
- `M` `CHANGELOG.id.md` — Record the same changes in Indonesian
- `M` `CHANGELOG.md` — Record this release and the globe commit
- `M` `CONTRIBUTING.id.md` — Explain checks in Indonesian
- `M` `CONTRIBUTING.md` — Document data and model checks
- `M` `README.id.md` — Update Indonesian findings and instructions
- `M` `README.md` — Explain findings, filters and reproduction
- `M` `assets/css/landing.css` — Fit updated job summaries
- `M` `assets/css/style.css` — Fit evidence panels and tables on narrow screens
- `M` `assets/js/app.js` — Show local evidence, uncertainty and downloads in both languages
- `M` `assets/js/landing.js` — Use the selected country and job for the new indicators
- `M` `assets/js/model.js` — Align pay calculations and local group lookups
- `M` `dashboard/index.html` — Update dashboard controls and copy
- `M` `data/data.js` — Bundle the revised dashboard data
- `R` `data/export/risiko_ai_pekerjaan.csv` -> `data/export/automation_risk.csv` — Keep historical automation measures under an English name
- `A` `data/export/calibration.csv` — Compare forecast probabilities and observed frequencies
- `R` `data/export/negara.csv` -> `data/export/countries.csv` — Use an English filename and refresh country statistics
- `A` `data/export/country_exposure.csv` — Report weighted exposure and workforce coverage
- `A` `data/export/country_sectors.csv` — Include sector reference years and scaling flags
- `A` `data/export/data_quality.csv` — List source, population, missingness and imputation flags
- `M` `data/export/dataset.json` — Refresh the full machine-readable dataset
- `D` `data/export/estimasi_gaji_bulanan_usd.csv` — Retire the old monthly export
- `A` `data/export/group_model.json` — Store fitted group results for offline builds
- `A` `data/export/imputation_errors.csv` — Report held-out errors for five pay methods
- `R` `data/export/klaim_media.csv` -> `data/export/media_claims.csv` — Use an English name for media claims
- `A` `data/export/monthly_pay_usd.csv` — Report pay, quartiles, year and method
- `A` `data/export/occupation_evidence.csv` — Link occupations to ISCO tasks and US trends
- `R` `data/export/pekerjaan.csv` -> `data/export/occupations.csv` — Refresh the catalogue with English filename
- `A` `data/export/outlook_2029.csv` — Publish group growth, uncertainty and decline estimates
- `D` `data/export/paparan_negara_2029.csv` — Retire the old national score
- `D` `data/export/ramalan_2029_pekerjaan.csv` — Retire the old occupation probability
- `A` `data/export/rolling_validation.csv` — Record training and test windows
- `R` `data/export/uji_klaim_sektor.csv` -> `data/export/sector_evidence.csv` — Rename the sector claim comparison
- `D` `data/export/sektor_negara.csv` — Replace the previous sector export
- `R` `data/export/sumber_data.json` -> `data/export/sources.json` — Refresh data references under an English filename
- `A` `data/export/validation.json` — Publish out-of-time model comparisons
- `A` `data/raw/canada_ai.csv` — Include employer responses on AI and staffing
- `A` `data/raw/employment_panel.csv` — Include two-digit employment histories
- `A` `data/raw/eurostat_monthly_2022.csv` — Include comparable monthly earnings cells
- `A` `data/raw/evidence_sources.json` — Record download URLs and SHA-256 hashes
- `A` `data/raw/genai_tasks.csv` — Include task descriptions and exposure scores
- `A` `data/raw/macro.csv` — Include price, output and unemployment indicators
- `A` `data/raw/major_employment_panel.csv` — Include major-group employment histories
- `A` `data/raw/minimum_wage_notes.csv` — Retain official minimum wage metadata
- `A` `data/raw/monthly_pay_panel.csv` — Include historical pay by group
- `A` `docs/data-credits.md` — Credit data providers and explain adaptations
- `M` `docs/screenshot-en.png` — Refresh the English dashboard preview
- `M` `docs/screenshot.png` — Refresh the Indonesian dashboard preview
- `M` `index.html` — Explain the new job and country results on the home page
- `A` `requirements-models.txt` — List optional model dependencies
- `M` `scripts/build_data.py` — Build quality flags, pay estimates and English exports
- `A` `scripts/check_data.py` — Check data, splits, currencies and JavaScript parity
- `M` `scripts/forecast_model.py` — Attach task evidence and validated group estimates
- `A` `scripts/import_evidence.py` — Download and prepare compact public datasets
- `M` `scripts/make_standalone.py` — Embed the revised downloads in the standalone dashboard
- `M` `scripts/method_content.py` — Update methodology and references in both languages
- `A` `scripts/train_models.py` — Fit and evaluate forecasts and pay imputations

</details>

---

## `053a991` (2026-12-15): Add a 3D globe and collapsible method sections

The flat world map is now a 3D globe that readers can turn, on both the dashboard and the home page. On the home page the globe sits in its own column, so every country on it can be clicked. The Method tab is easier to scan: each section opens and closes, and its text fills the width of the card.

### What changed

- **3D globe:** a new shared module draws an orthographic globe with shading, a graticule and a soft shadow. Drag to rotate, use **+** and **−** to zoom, or focus it and use the arrow keys. It turns to the selected country or continent by itself, and hover and click on countries work as before.
- **Home page:** the globe moved out from behind the sentence into its own column (below the text on phones). Countries on the left half were covered by the text and could not be clicked; now every country can be picked from the globe.
- **Method tab:** Method, Model performance, Limitations, Data sources, References, Glossary and Downloads open and close on their headings, with **Expand all** / **Collapse all**; the links at the top open the section they point to. Text is justified across the full width of the card.
- **Overview spacing:** the summary tiles no longer touch the numbered guide below them; block spacing can no longer be cancelled by a component's own margin.
- **Wording:** the bar chart key reads "solid fill" in Indonesian too, matching "dotted fill".

### Changed files (14)

- `A` `assets/js/globe.js`: 3D globe with drag, zoom, keyboard rotation, animated focus and a pin for the selected country.
- `M` `assets/js/app.js`: The overview map uses the globe and remembers its rotation and zoom; Method sections open and close.
- `M` `assets/js/landing.js`: The home page uses the globe and turns it to the chosen country.
- `M` `assets/css/style.css`: Globe colours for both themes, collapsible Method sections, justified Method text and fixed block spacing.
- `M` `assets/css/landing.css`: Two-column hero with the globe in its own column.
- `M` `index.html`: The globe container follows the text and loads `globe.js`.
- `M` `dashboard/index.html`: Loads `globe.js`.
- `M` `scripts/make_standalone.py`: Expects seven scripts, including `globe.js`.
- `M` `README.md`: Describes the globe and the collapsible Method sections.
- `M` `README.id.md`: Same changes in Indonesian.
- `M` `docs/screenshot.png`: Retaken with the globe.
- `M` `docs/screenshot-en.png`: Retaken with the globe.
- `M` `CHANGELOG.md`: Added the previous commit hash and this entry.
- `M` `CHANGELOG.id.md`: Same changes in Indonesian.

---

## `599c39a` (2026-12-15): Keep numbers and labels inside their boxes

Long figures no longer spill out of their boxes. The clearest case was the average pay tile on the Your Country tab, where a full rupiah amount such as Rp 2,861,900 ran past the edge of the tile on wide or zoomed screens.

### What changed

- **Summary tiles:** the large number in each tile now shrinks with the width of its tile and wraps as a last resort, so local-currency amounts fit at any screen width or browser zoom.
- **Model chart scale:** the "lowers the chance" and "raises the chance" labels above the coefficient chart wrap on narrow phones instead of overflowing.
- **Home page:** the at-risk job rows no longer extend past the edge of their card.
- Checked every dashboard tab and the home page in both languages, with and without local currency, at widths from 390 to 1680 px: no element overflows its box.

### Changed files (4)

- `M` `assets/css/style.css`: Tile numbers scale with the tile width; the chart scale labels wrap.
- `M` `assets/css/landing.css`: Removed the negative margin on the at-risk job rows.
- `M` `CHANGELOG.md`: Added the previous commit hash and this entry.
- `M` `CHANGELOG.id.md`: Same changes in Indonesian.

---

## `ec09534` (2026-12-15): Add contributing guides and keep English terms in Indonesian text

The repository now has contributing guides for outside contributors, and the Indonesian text keeps the project name and technical terms in English instead of translating them. The READMEs no longer link to the repository and changelog at the top.

### What changed

- **Contributing guides:** `CONTRIBUTING.md` and `CONTRIBUTING.id.md` explain how to report a problem, run the site, work with data, change the interface and submit a pull request, and end with an author readiness checklist.
- **Terminology:** the Indonesian interface, Method tab, README and changelog use "World Salary Map" instead of "Peta Gaji Dunia" and keep terms such as cross-validation, logistic regression, Brier score, LLM exposure, probability of computerisation and AI-resilient in English.
- **READMEs:** removed the Repository and Changelog links at the top and the changelog lines in the repository structure, and listed the contributing guides there.

### Changed files (22)

- `M` `CHANGELOG.md`: Added the commit hash to the previous entry and added this entry.
- `M` `CHANGELOG.id.md`: Same changes in Indonesian, with English technical terms.
- `A` `CONTRIBUTING.md`: Contributing guide with an author readiness checklist.
- `A` `CONTRIBUTING.id.md`: The same guide in Indonesian.
- `M` `README.md`: Removed the Repository and Changelog links and the project's Indonesian name; listed the contributing guides.
- `M` `README.id.md`: Same changes, with the English project name and technical terms.
- `M` `index.html`: Page title uses the English project name only.
- `M` `dashboard/index.html`: Page title uses the English project name only.
- `M` `assets/js/app.js`: Indonesian labels keep English technical terms and the English project name.
- `M` `assets/js/landing.js`: Same change on the home page.
- `M` `assets/js/model.js`: Header comment uses the English project name.
- `M` `assets/css/style.css`: Header comment uses the English project name.
- `M` `assets/css/landing.css`: Header comment uses the English project name.
- `M` `scripts/method_content.py`: Glossary, limitations and step labels keep English technical terms.
- `M` `scripts/forecast_model.py`: Coefficient labels keep English technical terms.
- `M` `scripts/ai_analysis.py`: Indonesian labels keep English technical terms (for example AI-resilient).
- `M` `scripts/build_data.py`: Source descriptions keep English technical terms.
- `M` `data/data.js`: Rebuilt with the new labels.
- `M` `data/export/dataset.json`: Rebuilt with the new labels.
- `M` `data/export/sumber_data.json`: Source descriptions keep English technical terms.
- `M` `data/export/risiko_ai_pekerjaan.csv`: The resilience label now reads AI-resilient.
- `M` `docs/screenshot.png`: Retaken with the English project name.

---

## `1194208` (2026-12-15): Forecast displacement to 2029, add a home page and a Your Country tab

The 2029 view is now a forecast instead of a threshold on an older study. A ridge logistic regression learns which US jobs lost their share of employment between 2021 and 2025 and forecasts the chance that each job's share falls between 2025 and 2029; a second model on ILO data adjusts that chance for each country's wage level. The site gets a home page that answers "As a [job] in [country]" in one sentence, the dashboard moves to `/dashboard/`, the tabs move to a rail on the right with icons, and the whole interface is redrawn as frosted glass in a new Midnight Cyan palette, with lime reserved for everything about 2029.

### What changed

- **2029 forecast (`scripts/forecast_model.py`):** a ridge logistic regression (standard library only, fitted by iteratively reweighted least squares) on 321 US occupations, with ten features: probability of computerisation, LLM exposure, BLS AI exposure, four O*NET work-context scales, relative wage, typical education and a pandemic-recovery control. It is compared with the probability of computerisation alone and with gradient boosting in repeated cross-validation (AUC 0.688 against 0.639 and 0.621), checked against the BLS 2025-35 projections (AUC 0.668), and its base rate is moved to the 2025-35 outlook with the King & Zeng prior correction. 16 of 322 jobs reach 70% or more in the US base model.
- **Country adjustment:** a second ridge logistic regression on 2,192 country × ISCO sub-major group pairs from 83 countries (ILO employment data) finds that easily automated jobs lose ground faster where wages are high (interaction 0.14, 90% bootstrap interval 0.08 to 0.22). Only its wage terms shift a job's chance away from the US model, using the job's own exposure, and in low-wage countries the shift is capped so it can remove the automation effect but never reverse it. Each country also gets its employment-weighted chance and its share of workers in high-risk jobs.
- **AI tab follows the selected country:** the **AI & the Future 2029** tab opens with the number of jobs at 70% or more in the selected country (or the US base model), a ranked list with **Top 20**, **70% or more** and **All**, and a new card, **How the model forecasts 2029**, with model scores and coefficients. The older 70% list is kept as **Technical risk**.
- **Your Country tab:** the **Indonesia** tab is now **Your Country** (**Negara Anda** in Indonesian). It sums up one country from every tab: pay, purchasing-power rank, gender gap, minimum wage, **2029 in [country]** with the jobs most and least likely to be displaced, highest and lowest pay, pay by group and sector, and what workers there say. Indonesia keeps its 2027 provincial minimum wages. Old links to `#t=indonesia` open the new tab.
- **Country detection:** the country is guessed from the device time zone (IANA `zone.tab`, read offline), and **Use my location** asks the browser for a position and matches it against the country shapes inside the page. Nothing is sent to any server.
- **2029 highlights:** a lime **2029** badge, lime-tinted cards and a lime 70% reference line mark every 2029 figure; red marks jobs at 70% or more. Chances are shown with one decimal, so 69.7% no longer reads as 70%.
- **Home page (`index.html`, `assets/css/landing.css`, `assets/js/landing.js`):** a large sentence with two pickers, **As a [job] in [country]**, answers with the estimated pay in local currency and the chance of displacement by 2029, its rank in that country and a meter with the 70% line, over a world map that marks the chosen country. Three findings follow (most at-risk jobs in the chosen country, continental pay, and whether farming is safe from AI) and a three-step **From data to forecast**. Language and theme are shared with the dashboard, and old links that carried a dashboard view in the address (for example `#t=ai`) are forwarded to `dashboard/`.
- **Tab rail and favicon:** the tabs moved to a sticky rail on the right with one icon each, and become a bottom bar on phones. A new favicon shows a cyan globe with a lime dot.
- **Glassmorphism, Midnight Cyan:** frosted glass panels with a solid fallback, light and dark themes on a navy-to-mist gradient, cyan for data, lime for 2029, red for risk. The map uses a seven-step colour ramp instead of a dot pattern; dotted fills now only mark estimates on bars.
- **Readability fixes:** the map's lightest colour no longer looks like "no data", Indonesia's minimum-wage tile says it is the DKI Jakarta figure, and every button and link meets the 44 px touch target.
- **Data and exports:** new raw files for BLS OEWS 2021, O*NET work context, ILO employment by occupation and time zones; two new downloads, `ramalan_2029_pekerjaan.csv` and `paparan_negara_2029.csv`; four new references, nine glossary terms and two limitations in the Method tab.
- **Docs:** both READMEs describe the forecast, its performance and limits, the home page and the new tab; this changelog starts here and covers every earlier commit.

### Changed files (26)

- `A` `CHANGELOG.md`: This changelog, with every commit since the first upload.
- `A` `CHANGELOG.id.md`: The same changelog in Indonesian.
- `M` `README.md`: Rewrote around the 2029 forecast: new findings, model performance, home page and tab guide, sources, limitations, glossary, references and repository structure.
- `M` `README.id.md`: Same changes in Indonesian.
- `M` `index.html`: Now the home page with the "As a [job] in [country]" sentence; the dashboard moved to `dashboard/index.html`. Forwards old dashboard links.
- `A` `dashboard/index.html`: The dashboard, moved from the root, with the glass top bar, the right-hand tab rail with icons and the new favicon.
- `A` `assets/css/landing.css`: Layout of the home page, its load animation and its mobile layout.
- `M` `assets/css/style.css`: Rewritten as the Midnight Cyan glass theme, with the tab rail, 2029 highlights, map colour ramp and larger touch targets.
- `A` `assets/js/landing.js`: Home page logic: pickers, answer card, background map, findings, language, theme and location.
- `A` `assets/js/model.js`: Pay estimate, country-adjusted 2029 chance and country detection shared by both pages.
- `M` `assets/js/app.js`: Forecast in the Overview, Occupations, AI and detail views; the AI tab follows the selected country; new Your Country tab; one-decimal chances; Method tab model section.
- `A` `scripts/forecast_model.py`: Both forecast models, cross-validation, external check, bootstrap and per-country summaries.
- `M` `scripts/build_data.py`: Runs the forecast, adds time zones and ISCO sub-major groups to the dataset, writes the two new exports and keeps each file's line endings.
- `M` `scripts/method_content.py`: Four references, 43 ISCO sub-major group labels, nine glossary terms and updated limitations.
- `M` `scripts/make_standalone.py`: Builds the single-file version from `dashboard/index.html`.
- `A` `data/raw/bls_oews_2021_catalog.csv`: US employment per occupation in May 2021, the start of the training window.
- `A` `data/raw/onet_work_context.csv`: Four O*NET work-context scales per occupation.
- `A` `data/raw/ilo_employment_isco08.txt`: ILOSTAT employment by ISCO-08 group for 173 countries, latest year and a comparison year.
- `A` `data/raw/tz_zone_country.csv`: Time zone to country table used to guess the visitor's country.
- `M` `data/data.js`: Rebuilt dataset with the forecast, the country panel results and the time zone table.
- `M` `data/export/dataset.json`: Rebuilt with the same additions.
- `M` `data/export/sumber_data.json`: Four new sources.
- `A` `data/export/ramalan_2029_pekerjaan.csv`: The 2029 chance and its inputs for each occupation.
- `A` `data/export/paparan_negara_2029.csv`: Each country's employment-weighted chance and share of workers in high-risk jobs.
- `M` `docs/screenshot.png`: New Indonesian screenshot of the dashboard.
- `M` `docs/screenshot-en.png`: New English screenshot of the dashboard.

---

## `ae4f844` (2026-12-15): Add bilingual UI, AI risk, and rewrite READMEs

The dashboard became fully bilingual and gained an AI section. Every label, occupation and country name switches between Indonesian and English, and a new **AI & the Future** tab shows which jobs are most and least likely to be automated by 2029, tests public claims that some sectors are safe from AI, and compares public and expert opinion. Both READMEs were rewritten in the structure of the other repositories.

### What changed

- **Bilingual interface:** an **ID / EN** switch in the top bar changes the whole dashboard, including 322 occupation descriptions written in English, and the choice is remembered and kept in shared links.
- **Automation risk above 70%:** each occupation was matched to the Frey & Osborne (2017) probabilities through a hand-checked SOC crosswalk; 97 of 319 occupations are above 70%, and 25 of them are backed by at least two recent signals (BLS 2025-35 projections, WEF 2025, AI exposure). A bar chart and an occupation filter show them.
- **AI-resilient jobs:** 20 occupations pass four evidence tests at once (probability and LLM exposure below 30%, low or moderate BLS AI exposure, no projected decline), each shown with its evidence.
- **Future-proof claim check and public sentiment:** 11 sectors named safe from AI by Indonesian media are scored on generative AI exposure, automation and demand to 2035; Pew 2025, Ipsos 2026 and 25 coded Indonesian headlines show what people think.
- **Method tab:** limitations, data sources, references and a glossary in the structure of the biomass-paradox repository, with downloads for the new tables.
- **Python analysis:** `scripts/ai_analysis.py` computes every AI figure with the standard library only.
- **Readability:** a numbered guide on the Overview and clearer labels and keys.
- **READMEs:** rewritten in English and Indonesian with a screenshot in each language and links to the repository.

### Changed files (22)

- `M` `README.md`: Rewritten with key findings, the AI results, a dashboard guide, sources, limitations, glossary and references.
- `M` `README.id.md`: Same changes in Indonesian.
- `M` `index.html`: Language switch, AI tab and bilingual page text.
- `M` `assets/css/style.css`: Styles for the AI charts, claim cards, evidence badges and the language switch.
- `M` `assets/js/app.js`: Both languages, the AI & the Future tab, risk tags in tables and the detail panel, and the new Method sections.
- `A` `scripts/ai_analysis.py`: Automation risk, AI resilience, sector claim check and sentiment analysis in Python.
- `A` `scripts/catalog_text_en.py`: English descriptions and labels for the occupation catalogue.
- `A` `scripts/method_content.py`: References, glossary and limitations in both languages.
- `M` `scripts/build_data.py`: Runs the AI analysis and adds its results and the English text to the dataset.
- `A` `data/raw/frey_osborne_2017.csv`: Probability of computerisation for 702 occupations.
- `A` `data/raw/eloundou_2024_llm_exposure.csv`: LLM exposure per occupation.
- `A` `data/raw/pew_2025_ai_jobs.csv`: Pew Research Center 2025 public and expert views by job.
- `A` `data/raw/ipsos_2026_ai_monitor.csv`: Ipsos AI Monitor 2026 results by country.
- `A` `data/raw/public_claims_media_id.csv`: 25 Indonesian headlines about AI and jobs, with stance codes.
- `M` `data/data.js`: Rebuilt dataset with the AI results and English text.
- `M` `data/export/dataset.json`: Rebuilt with the same additions.
- `M` `data/export/sumber_data.json`: New AI and public-opinion sources.
- `A` `data/export/risiko_ai_pekerjaan.csv`: Automation risk and evidence per occupation.
- `A` `data/export/uji_klaim_sektor.csv`: Sector claim check.
- `A` `data/export/klaim_media.csv`: The coded media headlines.
- `A` `docs/screenshot-en.png`: English screenshot for README.md.
- `M` `docs/screenshot.png`: New Indonesian screenshot for README.id.md.

---

## `93e4e50` (2026-12-15): Update LICENSE

Added Gregorius Adiyatma Pradana as a copyright holder of the code, next to Febrianggi Caesar Immanuel.

### Changed files (1)

- `M` `LICENSE`: Added the second copyright holder to the MIT License.

---

## `84c0832` (2026-12-15): Initial commit: upload World-Salary-Map

First upload of the dashboard *World Salary Map*: pay for 322 occupations in 19 sectors and 163 countries with official earnings data, plus 19 countries with only a minimum wage, shown per month or per year in US dollars, PPP dollars or local currency. The interface was in Indonesian, in a "dithered" design where solid fills are official data and dotted fills are model estimates.

### What changed

- **Dashboard:** Overview, Occupations, Countries, Sectors, Indonesia and Method tabs, a dithered world map, filters for continent, country, period and currency, a table view for every chart and a detail panel for every occupation.
- **Data pipeline:** `scripts/build_data.py` builds the dataset from ILOSTAT, BLS OEWS 2025, ONS ASHE 2026, BLS projections and Indonesia's 2027 provincial minimum wages, with a per-row checksum check.
- **Offline use:** self-hosted fonts and libraries, and a script that builds a single HTML file.
- **Docs:** READMEs in English and Indonesian, a screenshot and the MIT License.

### Changed files (47)

- `A` `.gitignore`: Ignores Python caches, the single-file build and system files.
- `A` `.nojekyll`: Lets GitHub Pages serve the files as they are.
- `A` `LICENSE`: MIT License for the code.
- `A` `README.md`: English README with findings, method and how to run it.
- `A` `README.id.md`: Indonesian README.
- `A` `index.html`: The dashboard page.
- `A` `assets/css/style.css`: The dithered design system.
- `A` `assets/js/app.js`: Dashboard logic.
- `A` `assets/fonts/LICENSE-ibm-plex-mono.txt`: Font licence.
- `A` `assets/fonts/LICENSE-open-sans.txt`: Font licence.
- `A` `assets/fonts/LICENSE-space-grotesk.txt`: Font licence.
- `A` `assets/fonts/ibm-plex-mono-latin-400.woff2`: Monospace font for figures.
- `A` `assets/fonts/ibm-plex-mono-latin-500.woff2`: Monospace font, medium weight.
- `A` `assets/fonts/open-sans-latin-wght.woff2`: Body font.
- `A` `assets/fonts/space-grotesk-latin-wght.woff2`: Heading font.
- `A` `assets/vendor/LICENSE-d3.txt`: d3 licence.
- `A` `assets/vendor/LICENSE-topojson-client.txt`: topojson-client licence.
- `A` `assets/vendor/LICENSE-world-atlas.txt`: world-atlas licence.
- `A` `assets/vendor/d3.v7.min.js`: d3 7.9.2 for charts and the map.
- `A` `assets/vendor/topojson-client.min.js`: Reads the map file.
- `A` `assets/vendor/world-110m.js`: Country shapes at 1:110m.
- `A` `data/data.js`: Dataset used by the page.
- `A` `data/export/dataset.json`: The dataset as JSON.
- `A` `data/export/estimasi_gaji_bulanan_usd.csv`: Monthly pay estimate per occupation and country.
- `A` `data/export/negara.csv`: Country table.
- `A` `data/export/pekerjaan.csv`: Occupation table.
- `A` `data/export/sektor_negara.csv`: Pay by sector and country.
- `A` `data/export/sumber_data.json`: List of sources.
- `A` `data/raw/bls_ai_exposure_2025_35.txt`: BLS AI exposure categories.
- `A` `data/raw/bls_ep_2025_35.csv`: BLS employment projections 2025-35.
- `A` `data/raw/bls_oews_2025.csv`: BLS OEWS May 2025 pay per occupation.
- `A` `data/raw/countries_meta.json`: Country names, codes and currencies.
- `A` `data/raw/country_regions.csv`: Continent and region per country.
- `A` `data/raw/ilo_minwage.csv`: ILOSTAT minimum wages.
- `A` `data/raw/ilo_occ_mean.csv`: ILOSTAT mean earnings by occupation group.
- `A` `data/raw/ilo_occ_median.csv`: ILOSTAT median earnings by occupation group.
- `A` `data/raw/ilo_sector.csv`: ILOSTAT mean earnings by sector.
- `A` `data/raw/ilo_sources.csv`: Labels of the ILOSTAT survey source codes.
- `A` `data/raw/ilo_total.csv`: ILOSTAT national average earnings.
- `A` `data/raw/indonesia_ump_2027.csv`: Indonesia's 2027 provincial minimum wages.
- `A` `data/raw/ons_ashe_2026p_ft.csv`: ONS ASHE 2026 pay per occupation.
- `A` `docs/screenshot.png`: Screenshot for the READMEs.
- `A` `scripts/build_data.py`: Builds the dataset and exports.
- `A` `scripts/catalog_rows.py`: Occupation catalogue with sector, ISCO-08 and SOC codes.
- `A` `scripts/catalog_text.py`: Indonesian descriptions, skills and UK SOC mapping.
- `A` `scripts/make_standalone.py`: Single-file HTML build.
- `A` `scripts/verify_checksums.py`: Checks the raw files against their checksums.
