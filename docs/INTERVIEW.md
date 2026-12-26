# Interview guide

## One-minute overview
Convert arbitrary two-column sensor CSV captures into portable HTML reports, threshold excursion events and time-series plots. The system is organized around validated csv → statistics and excursion detection → escaped, self-contained html report. Testing is focused on observable behavior and boundary conditions. Single channel and threshold; duration is bounded by observed timestamps, not a continuous estimate. No network service or live hardware.

## Discussion questions
- Why require strictly increasing timestamps? Unambiguous order and duration.
- Why escape input? Avoid injection into generated HTML.
- How could you extend? Multiple channels and hysteresis.
