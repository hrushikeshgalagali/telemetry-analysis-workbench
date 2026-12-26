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

## Scope and limitations
Single channel and threshold; duration is bounded by observed timestamps, not a continuous estimate. No network service or live hardware.

See [interview guide](docs/INTERVIEW.md). No claim of hardware deployment or personal authorship of AI-generated implementation.

## License
MIT for this new implementation. See LICENSE.

## Verification
See TEST_RESULTS.txt for local run. The GitHub Actions verification workflow passed on the initial published implementation.
