---
name: opt-outs
description: Opt-outs for the Replies & meetings agent. Treats a stop request in any wording as an opt-out that beats every other label, logs it in data/suppression.csv the same day with node scripts/gtm.mjs suppress, writes a removal list for live sequences, and checks that every opt-out reached the list. Nothing takes a person off it. Use in the same pass as Reply sorter, and whenever someone asks by phone or in person.
---

# Opt-outs: logged today, never written again

Tile: **Opt-outs**, "logged today, never written again". Chip: **today**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

Someone who asked not to be written to must never hear from you again: not in this campaign, not in the next list, not from a colleague's sequence. That holds only if the request is written down the day it arrives, in the one file every other skill reads first.

## When to use

- In the same pass as Reply sorter, whenever replies come in.
- When someone asks by phone, in person or on a professional network (`--channel phone`, `other` or `network`; the data README lists the same four values).

## Reads

- `work/replies-meetings/first-replies.csv`: the `unsubscribe` rows.
- `data/suppression.csv`: the opt-out list (created with its header if missing).

## Steps

1. **A stop request in any wording is an opt-out**, even inside a friendly note or a complaint, and it beats every other label.
2. **Log it today**, in the same pass that labels it: `node scripts/gtm.mjs suppress <email> --reason "<their words, short>"`. One row per person; addresses compared ignoring case; an address already on either list is left as it is. An opt-out first read on a later day is logged at once, and the reason says it came in on that date, so many days late.
3. **No sales reply, no nurture.** At most a one-line confirmation, drafted for the person.
4. **The removal list**: write `work/replies-meetings/<date>_remove-from-sequences.csv` (the address, the campaign, the date logged). Taking them out of live sequences in the sending tool is the person's, or a connected write after their yes.
5. **Check it held**: every `unsubscribe` label has a row in `data/suppression.csv`, and no address is there twice. Report rows added and rows skipped.
6. **Nothing takes a person off the list.** Asked to, the skill refuses and cites the rule.
7. Every skill that builds a list, drafts or suggests outreach reads this file first, drops matches with a reason, and checks again before writing copy; `export-list` leaves opted-out addresses out, and `campaign-record` refuses an export that holds one.

## Frontal's rule

- Any request to stop, however it is phrased, is an opt-out: record it today and never nurture [1]; a stop request wins over every other label [2] [3].
- Append one row per opt-out, creating the file if it is missing; addresses compared ignoring case [4] [5]; they come out of every active sequence, with no sales reply [6]; report rows added and skipped [7]; taking them out of live campaigns waits for the person's yes [8].
- The opt-out list is kept the same day it happens [9]; the lists always win and nothing puts someone back [10]; check before research and again before copy, and say when the file is missing or stale [11] [12].
- Check that suppression caught every opt-out [13].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L26
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L39
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L25
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L40
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L19
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L49
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L59
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L67
[9]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L9-L12
[10]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L18
[11]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L30-L35
[12]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/outbound-pipeline/SKILL.md#L41
[13]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L54

## Output

- `data/suppression.csv`: one row appended per opt-out (append only).
- `work/replies-meetings/<date>_remove-from-sequences.csv`: the addresses to take out of live sequences.
- Worked example (fictional practice data): 13 opt-outs between 2026-01-23 and 2026-03-09, each on the list the day it came in, for example [2026-02-03](../../../examples/practice-company/work/replies-meetings/2026-02-03_remove-from-sequences.csv) (three: one from C1 while it was stopped, one each from C3 and C3B). Each file shows `logged_late_days` 0 and the date it reached `data/suppression.csv`.

## Never

- Never removes anyone from `data/suppression.csv` or `data/do-not-contact.csv`.
- Never sends a sales reply or a nurture message to someone who opted out.
- Never claims sends made by hand or by the sending tool's own schedule are covered: only what runs through this repo reads the file.

## Hands over

None. The list is read by every list and draft skill, and by `export-list`.
