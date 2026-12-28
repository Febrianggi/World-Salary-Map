# Contributing

**English** · [Bahasa Indonesia](CONTRIBUTING.id.md)

Contributions to World Salary Map are welcome, from correcting a single figure to improving the code or the translations. This guide explains how to report an issue, prepare a change and submit it for review.

## Contents

- [Ways to contribute](#ways-to-contribute)
- [Running the site locally](#running-the-site-locally)
- [Working with data](#working-with-data)
- [Changing the interface](#changing-the-interface)
- [Submitting a pull request](#submitting-a-pull-request)
- [What happens to a pull request](#what-happens-to-a-pull-request)
- [Author readiness checklist](#author-readiness-checklist)
- [License](#license)

## Ways to contribute

- To report a bug, open an issue that states the page or tab, the language and theme in use, the device or screen width, the steps that lead to the problem and the expected result. Please attach a screenshot where possible.
- To report an incorrect figure, open an issue with the occupation, the country, the value shown and the official source you compared it with, including a link.
- To propose a new feature or data source, open an issue before starting work so the scope can be agreed in advance.
- To submit a fix, fork the repository, make the change on a separate branch and open a pull request against `main`.
- Corrections to the Indonesian or English wording are also welcome.

## Running the site locally

Python 3 is the only requirement. From the repository folder, run:

```bash
python -m http.server 8000
```

The home page is then available at http://localhost:8000 and the dashboard at http://localhost:8000/dashboard/.

## Working with data

- Use official statistics (for example ILOSTAT, national statistics offices, BLS, ONS or BPS) or peer-reviewed studies. Figures from job advertisements or self-reported salary websites are not accepted.
- Store raw source files in `data/raw/`, together with the source name, the licence and the download date.
- Refit with `python scripts/train_models.py` after panel or imputation input changes. Install `requirements-models.txt` first. The site build reads these estimates.

```bash
python scripts/build_data.py
python scripts/verify_checksums.py   # the last line should read: SEMUA COCOK
python scripts/check_data.py
```

- GitHub runs the same checks on every pull request. See [What happens to a pull request](#what-happens-to-a-pull-request).
- Report rolling test metrics by target and ISCO level. Separate exposure from employment and check missing-data fallbacks.

## Changing the interface

- The site uses plain HTML, CSS and JavaScript, with no build step or framework. Please keep it that way and add a new library only when there is no simple alternative.
- The site is bilingual. Any text you add or change needs an Indonesian and an English version. If you can only provide one of them, mention it in the pull request and the maintainers will help with the other.
- Check the change in both light and dark themes and at phone width; the device toolbar in your browser is sufficient.
- Keep the interface accessible: controls should be easy to tap, text should be easy to read, and every function should be usable with a keyboard.

## Submitting a pull request

1. Fill in the template that GitHub shows when you open the pull request: what the change does and why it is needed, the source of any new figure, and how you checked it. Link the related issue if there is one.
2. If the change affects data or the model, run the commands in [Working with data](#working-with-data).
3. Open the home page and the dashboard to confirm that nothing is broken.
4. If the change alters what readers see or how the project is run, update `README.md` and `README.id.md`.

Small, focused pull requests are easier to review. If you are unsure about any step, ask in the issue or the pull request.

## What happens to a pull request

1. **Title.** Write it as `type(scope): message`, for example `fix(globe): keep the chosen country in view`. The scope is optional. The types are `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`. The title becomes the commit message after the merge.
2. **CI** (`.github/workflows/ci.yml`). GitHub rebuilds the data and compares it with the committed files, then opens the home page and every dashboard tab in both languages, at desktop and phone width. On a first contribution, a maintainer has to approve the run.
3. **AI review.** Once the repository has CodeRabbit installed, it waits for CI and then comments on the changed lines with suggested fixes (`.coderabbit.yaml`). Fix each comment, or reply with the reason you disagree. It can be wrong.
4. **Maintainer review.** A maintainer looks at the pull request once CI is green and the comments are answered, and decides on the merge.

To run the page check yourself, with Google Chrome installed:

```bash
python -m pip install playwright
python scripts/check_pages.py   # the last line should start with: OK
```

## Author readiness checklist

Before requesting a review, please confirm the following:

- [ ] I have read this guide and searched existing issues and pull requests for the same topic.
- [ ] My branch is up to date with `main`.
- [ ] The pull request covers a single topic and its description explains what changed and why.
- [ ] Every new figure comes from an official source or a peer-reviewed study, and the source and its licence are recorded.
- [ ] I did not edit generated files (`data/*.js`, `data/export/`) by hand.
- [ ] If I changed data or the model, `build_data.py` ran without errors and `verify_checksums.py` ended with `SEMUA COCOK`.
- [ ] New or changed text is available in Indonesian and English, or I have noted which language still needs help.
- [ ] I checked the home page and the dashboard in light and dark themes, on desktop and at phone width, and the browser console shows no errors.
- [ ] I can use every new control with a keyboard.
- [ ] The READMEs are updated if readers or users will notice the change.
- [ ] I have the right to submit this work under the project's license.

## License

By contributing, you agree that your code is released under the [MIT License](../LICENSE). Data you add keeps the licence of its source, which must allow redistribution.
