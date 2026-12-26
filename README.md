# Telemetry Analysis Workbench

[![Verification](https://github.com/hrushikeshgalagali/telemetry-analysis-workbench/actions/workflows/ci.yml/badge.svg)](https://github.com/hrushikeshgalagali/telemetry-analysis-workbench/actions/workflows/ci.yml)

Convert arbitrary two-column sensor CSV captures into portable HTML reports, threshold excursion events and time-series plots.

**Provenance:** New AI-assisted portfolio project prepared for Hrushikesh Galagali to study, extend and demonstrate.

## Architecture
Validated CSV → statistics and excursion detection → escaped, self-contained HTML report.

## Run and test
```sh
python analyze.py example.csv --limit 30 --output report.html
python -m unittest -v
```

## Browser workbench

Open `web/index.html` in a modern browser directly from a cloned repository, or serve the folder with `python -m http.server 8000 --directory web` and visit `http://localhost:8000`. No backend or data uploads. The built-in synthetic sample matches `example.csv`; select a numeric `time_s,value` capture and adjust the upper threshold. The chart, metrics and open/closed excursion table update together. Browser input is limited to 2 MB and 50,000 numeric samples (no quoted fields or other CSV dialects).

```sh
node --test web/core.test.js
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install chromium
node web/browser.test.cjs
```

The new hosted workflow checks the CLI, browser analysis core and a Chromium smoke test; desktop/mobile screenshots are produced by CI. [Verified run 51912639676](https://github.com/hrushikeshgalagali/telemetry-analysis-workbench/actions/runs/51912639676) passed the existing Python tests, all six Node tests and Chromium smoke assertions, including invalid-file recovery and mobile layout. Desktop/mobile screenshots were uploaded as the `browser-preview` artifact. Earlier runs exposed an unsupported runner OS and mobile overflow; both were corrected. No public live deployment is claimed.

## Scope and limitations
Single channel and threshold; duration is bounded by observed timestamps, not a continuous estimate. No network service or live hardware.

See [interview guide](docs/INTERVIEW.md). No claim of hardware deployment or personal authorship of AI-generated implementation.

## License
MIT for this new implementation. See LICENSE.

## Verification
See TEST_RESULTS.txt for local run. The GitHub Actions verification workflow passed on the initial published implementation.
