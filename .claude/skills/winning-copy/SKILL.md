---
name: winning-copy
description: Winning copy for the Content & ads agent. Ranks email campaigns of 500 sends or more by positive reply rate (first replies only), takes the top 20% as winners, breaks each into its parts (subject, opening, what the opening drew on, proof, call to action, length, the step that drew the replies) and writes what your best emails share as a playbook of patterns to test, with test verdicts first, cuts by segment and role, decay signals and a bank of buyers' own words. Under 30 ranked campaigns every pattern is a hypothesis. Use each quarter, or before a new campaign's copy is written.
---

# Winning copy: what your best emails share

Tile: **Winning copy**, "what your best emails share". Chip: none.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

Winning copy comes from data, not brainstorming: rank what you already sent, break the winners into their parts, and write down the patterns so the next campaign starts from them. The output is a playbook of patterns to test, never a template to paste.

## When to use

- Each quarter, as a copy review, and before Outbound writes the copy for a new campaign.
- When someone new starts writing copy and needs to learn what works with your buyers.
- When a winning campaign's results start to fall (the decay signals in `playbook.md`).

## Reads

- `data/campaigns.csv` and `data/sends.csv`: each email campaign, its launch date and its sends.
- `work/replies-meetings/first-replies.csv`: the first reply of each contact with its label and `sequence_step` (made by Reply sorter); `data/replies.csv` for the words of positive replies.
- `data/copy/<campaign_id>.md`: what each campaign actually sent, step by step (template `data/copy/copy-template.md`). A campaign with no copy file is ranked but its copy is not analysed, and the playbook names it.
- `data/experiments.csv` and the test verdicts from Reporting & ops: which differences were tested one variable at a time.
- `gtm/icp.md` (segments and buying-group roles), `gtm/metric-definitions.md` (the positive reply rate and the baseline), `gtm/facts.md` (to name the proof each email used).
- `.claude/skills/winning-copy/playbook.md`: the parts to capture, the pattern tables, the decay table, the playbook and the worksheet.

## Steps

1. **Pull every email campaign** with its sends to date and its launch date. Positive reply rate: first replies labelled positive (interested, soft or referral) over sends, as `gtm/metric-definitions.md` defines it. Count the replies by `sequence_step`: step 1 against the follow-ups.
2. **Rank only what can be ranked.** A campaign is ranked at 500 sends or more, 21 days or more after its launch (Small samples). From 200 to 499 sends it is shown, read only, and never ranked; under 200 it is left out and named.
3. **Winners are the top 20% of ranked campaigns** by positive reply rate, at least one. Show each rate beside its send count and the baseline.
4. **Under 30 ranked campaigns, every pattern is a hypothesis**: the playbook says so at the top, and each pattern goes to Experiments as a single-variable test before anyone treats it as a rule.
5. **Break every ranked campaign into its parts** with the worksheet in `playbook.md` (the winners and the rest, so the difference shows): the exact subject, its word count and form; the exact opening line and what it drew on, in First lines' four ways in (a dated signal, what that change does to teams like theirs, a pattern from your real results, a precise question about the problem, or nothing specific); the pain; the value; the proof and its F number; the call to action and its kind; the tone; the word count of step 1; the step that drew the positive replies.
6. **Test verdicts first.** Where `data/experiments.csv` holds a test of one of these parts, its verdict outranks any pattern seen across campaigns: a won test is a finding, an inconclusive one is still a hypothesis, and the playbook says which.
7. **Look for patterns** in subjects, openings, calls to action and length, using the tables in `playbook.md`, and **cut them by segment and by role** from `gtm/icp.md`. When the winners all come from one segment, say the pattern may be the segment, not the copy.
8. **Check for decay** on campaigns still sending, with the decay table: a fall of 30% or more from a campaign's peak rate calls for new variants; step 1 falling while steps 2 and 3 hold points at the subject; every step falling at once goes to Lists & data and Deliverability before any copy change.
9. **Keep a bank of the buyers' own words**: exact phrases from positive first replies, with the reply id. Their way of saying yes is the best raw material for the next copy, used as phrasing, never quoted as a customer.
10. **Write the playbook** in the layout of `playbook.md`, with the date, the campaigns and sends it is based on, and the refresh dates. Extract the pattern, never the words: "open on what a missed window does to teams like theirs" is a pattern; the winner's sentence pasted into a new campaign is not.

## Frontal's rule

- The pipeline: pull campaigns with enough data, rank by positive reply rate, analyse the winners, codify the patterns, test them in new campaigns, update the playbook [1].
- Winning means the top 20% of campaigns by positive reply rate, positive and not total replies, because total replies include "not interested" and "remove me" [1].
- Break every winning email into its parts, then look for subject, opening, call to action and length patterns, and cut them by role, segment and stage [1].
- Copy decays: watch a 30% fall from the peak, step 1 against later steps, and every step at once; rotate subjects every 4 to 6 weeks, refresh the body every 8 to 12 weeks, rebuild the full sequence every quarter (Frontal's rule of thumb) [1].
- Below about 30 campaigns you are working with anecdotes, not patterns; extract the pattern, not the words; keep a bank of the buyers' own phrases [1].
- This repo's choices: it ranks only at 500 sends or more (Small samples), where the source's floor is 200 sends and 14 days [1], and it tests one variable at a time (Experiments), where the source suggests ten variants of 200 sends each [1].

Source: Frontal's earlier public GTM loop repository, commit ba67446.

[1]: https://github.com/kenny589/gtm-flywheel/tree/ba67446

## Output

- `work/content-ads/winning-copy/<YYYY-MM-DD>_playbook.md`: the ranking, a worksheet per ranked campaign, the patterns with their evidence, the tests to run, the decay check and the bank of buyers' words.
- Worked example (fictional practice data): [the playbook of 2026-04-06](../../../examples/practice-company/work/content-ads/winning-copy/2026-04-06_playbook.md), at the end of the practice quarter. Four campaigns reach 500 sends (C2 is read only at 336); C3B is the one winner. Its opening drew on what a missed delivery window does to teams like theirs, but test X1, which changed only that line, was too small to call, and both wholesale campaigns beat both others: the playbook says the pattern may be the segment and sends it back to Experiments.

## Never

- Never ranks a campaign under 500 sends, and never calls a pattern a rule below 30 ranked campaigns.
- Never copies a winning email into a new campaign: it writes the pattern, and Outbound drafts the new copy from your facts.
- Never quotes a prospect's reply as a customer's words in copy.
- Never changes a live campaign: the person decides what to test, and launches are theirs.

## Hands over

None. The patterns go to Experiments as single-variable tests and to Outbound for the next campaign's copy; the channel results feed the monthly review, D11.
