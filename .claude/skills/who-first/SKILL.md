---
name: who-first
description: Who first for the Signals agent. Puts every account with signals into one ranked list on 100 points (fit up to 45, signals up to 40, evidence up to 15), excludes customers, open deals, competitors, partners and the never-contact list first, and sorts the rest into four tiers from write first to leave, each with its strongest signal and a plain reason. Use when planning the week's outreach, and after each morning's checks.
---

# Who first: one ranked list

Tile: **Who first**, "one ranked list". Chip: **4 tiers**.
Agent: Signals (stage 2). Workspace: the repo root, or the practice company with `--practice` on every command.

The job is to put the list in working order. Every point must trace back to something in the files read, so the person can look at any score and see why it is where it is.

## When to use

- When planning the week's outreach.
- After each morning's Signal check, to see where today's accounts sit against the rest.

## Reads

- `work/signals/signals.csv` (grouped by company) and `work/signals/signal-check.csv` (each account's status).
- `data/accounts.csv`: industry, headcount, tools.
- `gtm/icp.md`: the yardstick. With no agreed ICP, fit scores 0 and every reason says "fit not scored".
- `data/suppression.csv`, `data/do-not-contact.csv` (its competitor and partner rows included), `data/customers.csv`, `data/deals.csv`.

## Steps

1. **Exclusions first**: customers, open deals, competitors, partners and the never-contact list go to `work/signals/excluded.csv` with the reason and no score.
2. **Fit, up to 45**:
   - industry: 15 if it is a target industry, 7 for a close neighbour you can name, 0 otherwise or blank;
   - headcount: 15 inside the band, 7 within 25% of either edge, 0 outside or blank;
   - a visible need (a tool you replace or connect to, or a job post naming the problem): 15 direct and quotable, 7 indirect, 0 none.

   A blank field earns nothing.
3. **Signals, up to 40**: score each signal row on its own, by strength and age, then add them up and stop at 40.

   | Signal date | HIGH | MEDIUM | LOW |
   |---|---|---|---|
   | in the last 30 days | 14 | 8 | 3 |
   | 31 to 90 days ago | 7 | 4 | 1 |
   | older than 90 days | 0 | 0 | 0 |

   HIGH means under three months old, concrete, and usable in a first message as is. A row with no source or no date scores 0, but is named in the reason.
4. **Evidence, up to 15**: industry filled 3, headcount filled 3, tools filled 3, at least one signal with both a source and a date 6.
5. **Tier the 100-point total**: 75 to 100 write first; 55 to 74 this cycle; 35 to 54 wait for a new signal; 0 to 34 leave for now.
6. **Status from Signal check**: a held or suppressed account shows that status in place of a write tier, and an account with no fresh signal today waits for a new one.
7. **Write one ranked file**, highest first: the parts, the tier, the status, the strongest signal (the row that earned the most points), the newest date, the sources, and one or two plain sentences naming the facts behind the biggest numbers. A cell starting with =, +, -, @, a tab or a carriage return is stored as text. Every input company appears exactly once, ranked or excluded.

## Frontal's rule

- Every point traces back to something in the files; a blank field earns nothing [1].
- No ICP: fit is 0 and every reason says so [2].
- Fit: industry 15 or 7, headcount 15 or 7, a visible need 15 or 7 [3]; signals by strength and age, stopped at 40, unsourced or undated rows score 0 [4]; evidence 3, 3, 3 and 6 [5].
- HIGH strength: under three months old, concrete, and usable in a first message as is [6].
- The four tiers [7]; one row per company, highest first, the strongest signal and a plain reason, spreadsheet-safe cells [8]; every company exactly once [9].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L10
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L18
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L30-L32
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L36-L44
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L52-L55
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/signal-scraper.md#L62
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L63-L66
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L70-L74
[9]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/lead-prioritizer.md#L96

## Output

- `work/signals/who-first.csv`: one row per ranked company with fit, signals, evidence, total, tier, status, strongest signal, newest date, sources and the reason.
- `work/signals/excluded.csv`: the excluded companies, each with its reason.
- Worked example (fictional practice data): [the practice company's list on 2026-03-17](../../../examples/practice-company/work/signals/who-first.csv): Practice Account L090 tops it at 59 (this cycle), led by a champion's move; Practice Account F021's round, 42 days old, earns only the 31-to-90-day points, so it totals 50 and waits for a new signal; Practice Account W047 shows its layoff hold in place of a tier; [Practice Account W031 is excluded](../../../examples/practice-company/work/signals/excluded.csv) as an open deal, while Practice Account L066, whose only do-not-contact row is one person's hard bounce, stays on the list.

## Never

- Never gives a point it cannot trace to a file, and never fills a blank field with a guess.
- Never scores an excluded company, and never lists a company twice.
- Never sends; the person works the list.

## Hands over

None. The person works the list; the D03 receipts come from Signal check.
