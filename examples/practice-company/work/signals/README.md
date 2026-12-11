# Signals: the practice company's signal files

> Practice company: fictional practice data. Not a result, not a benchmark.

Written by the Signals agent's skills from `data/events.csv`, `data/moves.csv`, `data/people-watch.csv`, `data/site-visits.csv` and `data/touches.csv`. The sweep "runs" at 07:00 UTC; 9 mornings between 2026-01-09 and 2026-03-16 found something new (`digest/`, and `act/` for the mornings with an act row, email blank). Snapshots of boards and pages are not part of the practice data: the events stand in for what the diffs found.

- `signals.csv`: every signal, with its quote, dates, window and source (Morning sweep, Hiring, funding, news, Job changes).
- `events-scored.csv`: each event's evidence check, points, timing and the challenge it creates (Hiring, funding, news).
- `fit.csv`: the four fit fields per account with a signal (Signal check, check 1).
- `signal-check.csv`: the twelve checks per account, each morning a new signal was found.
- `holds.csv`: layoff holds and their release dates (Layoff hold).
- `job-changes.csv`: moves, days since the start date, timing, route (Job changes).
- `stack-queue.csv`: distinct fresh signals, compound score, band, act-now flag (Signal stacking).
- `response-queue.csv`: lane, deadline, first touch, on time, late or missed (Response time); `drafts/`: the first-message draft for the top-lane account, for its owner to edit.
- `who-first.csv` and `excluded.csv`: one ranked list as of 2026-03-17 (Who first).
