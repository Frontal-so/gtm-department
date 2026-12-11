---
name: real-reply-rate
description: Real reply rate for the Reporting & ops agent. Owns the one rate every retro, test and review uses - positive replies over all sends - first replies labelled interested, soft or referral, over every send recorded, never the raw reply rate. Out-of-office and bounce messages are not replies, and under 500 sends the rate is only read. Bands at 500 sends or more - under 1% fix or stop, 2 to 5% keep and iterate, above 5% scales - are information for the person. Computed by script, never by hand (node scripts/gtm.mjs reply-rates, retro, experiments, variance). Use whenever a reply figure is quoted, compared or decided on.
---

# Real reply rate: positive replies over all sends

Tile: **Real reply rate**, "positive replies over all sends". Chip: **5% scales**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

"A 5% reply rate can be worse than a 1% reply rate. What matters is positive replies over total sent." [2] A raw reply rate counts everyone who answered, the ones asking to be left alone included. This rate counts only the people who want to hear more, over everyone written to, and it is the only rate the repo decides on.

## When to use

- Whenever a reply figure is quoted, compared or used for a call: the Wednesday scores, the day-21 retro, a test's arms, the monthly variance and channel reviews, the quarterly ranking.
- When someone quotes a raw reply rate as good news.

## Reads

- `work/replies-meetings/first-replies.csv`: one row per contact's first reply, with its label from Reply sorter (the 11 labels in [labels.md](../reply-sorter/labels.md)).
- `data/sends.csv` (sends per campaign and day), `data/campaigns.csv`.
- `gtm/metric-definitions.md`: the agreed definition (changing it is a guarded edit).

## Steps

The rate lives in one file, `scripts/lib/replies.mjs`; these steps follow its parts, so what the text says and what the scripts compute stay the same thing.

1. **Which reply counts** (`firstReplies`, `countedLabel`): the first reply of each contact, with its one label. A label under 0.7 confidence (`UNSURE_BELOW`) counts as `other`. Later messages in the same thread are conversation and are never counted.
2. **The top of the fraction** (`POSITIVE`): first replies labelled `positive_interested`, `positive_soft` or `positive_referral`.
3. **The bottom of the fraction**: every send recorded for the campaign in the period in `data/sends.csv`, bounced sends included, as the formula is written. The definition is printed beside every rate.
4. **Never a reply** (`NOT_REPLIES`): `ooo` and `bounce` stay out of every reply count, raw or positive.
5. **Raw against real, on the practice data**: C4 drew 19 first replies on 812 sends (2.34% raw) and C3B 26 on 680 (3.82% raw), so on the raw rate C3B looks about 1.6 times better. Counting positives, C4 had 2 (0.25%) and C3B 19 (2.79%): about eleven times. The raw rate rewards any answer; the real rate shows who wants the meeting.
6. **The band** (`band`), printed beside the rate for information: under 500 sends (`SAMPLE_FLOOR`), "report only, decide nothing". At 500 or more: under 1%, fix or stop, looking at the sending setup first, then the copy, then the list; 1% to under 2%, no call, because the source gives none; 2% to 5%, keep it running and iterate, with exactly 5.00% still in this band; above 5%, scale. The keep, stop or test call itself is the day-21 retro's, against your baseline, and the person makes it.
7. **The protective shares** (`pauseFlag`), at any volume and strictly over the line: hostile replies over 0.3% of sends (`HOSTILE_OVER`) or opt-outs over 2% (`UNSUB_OVER`) put a pause recommendation in front of the person (Angry replies, Opt-outs).
8. **Where it is printed**: `node scripts/gtm.mjs reply-rates` (Wednesday, through Positive replies), `retro` (day 21), `experiments` (each arm) and `variance` (per segment) all call these functions. A rate is never worked out by hand in a draft.
9. **After the count**: what happens to each label next belongs to Replies & meetings (Positive replies, Referrals, Angry replies, Opt-outs), drafted for the person to send.

## Frontal's rule

- The metric Frontal optimises is "positive replies over total sent, not raw replies" [1]; a high raw rate can hide a worse campaign [2]; the formula: interested, soft and referral over total sent [3].
- Eleven labels, exactly one per reply, `other` under 0.7 confidence [4].
- Counting: the first reply per contact only; out-of-office and bounce out of the counts; under about 500 sends, report and decide nothing [5].
- The bands: under 1% after 500 sends, 2% to 5%, above 5%; and the protective lines, hostile over 0.3% or opt-outs over 2% of sends [6].
- Scored every week and at day 21 [7].
- This repo's choices: the steps follow `scripts/lib/replies.mjs`; the bottom of the fraction is every send as recorded, as the formula says; "above 5%" is read literally, so 5.00% keeps; no call between 1% and 2%, where the source has no band.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L43
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L60
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L5-L7
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L15-L31
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L33-L37
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L42-L47
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L56-L58

## Output

- No file of its own: the rate, its count, its band and its definition in every page that prints one (`work/replies-meetings/<date>_wednesday-scores.md`, the retros, the test reads, the variance pages).
- Worked examples (fictional practice data): the Wednesday scores of [2026-02-11](../../../examples/practice-company/work/replies-meetings/2026-02-11_wednesday-scores.md) (C3 and C3B in the 2% to 5% band after 510 sends each, C1 under 1% after 503, C2 under 500 and read only); C4's day-21 retro of [2026-03-08](../../../examples/practice-company/work/reporting-ops/retros/2026-03-08.md) (17 first replies, 2 positive, 0.31% on 649 sends).

## Never

- Never reports a raw reply rate as the result, and never counts an out-of-office or bounce message as a reply.
- Never counts a second message from the same contact.
- Never computes a rate by hand, and never changes the definition without the person's agreement.
- Never turns a band into a keep, stop or scale call: that is the retro's and the person's.

## Hands over

None. The rate feeds D06, D11, D12, every day-21 retro and every test verdict.
