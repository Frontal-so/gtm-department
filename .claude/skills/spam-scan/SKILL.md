---
name: spam-scan
description: Spam scan for the Outbound agent. Checks every email version before it is loaded anywhere in three passes (the shape of each email, the subject line, the words), with zero links allowed in email 1, and returns PASS or FIX with each flag, its level and its fix. Use on every version and every variant of a sequence before Campaign builder packages it.
---

# Spam scan: every email version checked first

Tile: **Spam scan**, "every email version checked first". Chip: **0 links in email 1**.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

The last check on the words before anything is loaded: what a filter, or a tired reader, would mark as spam.

## When to use

- On every email version before it is loaded anywhere, and on every branch of text that varies per send: a flag hides in the branch nobody scanned.
- Again after any edit to a live version.
- When Inbox test lands between 80% and 90%: scan the live versions for the loudest trigger.

## Reads

- `work/outbound/campaigns/<campaign>/sequence.csv` and `messages-by-level.csv`.
- `.claude/skills/spam-scan/rules.md`: the three passes, each check's level, the word lists and the fixes.

## Steps

1. **Pass 1, the shape** of each email (`rules.md`): links, styling and images, length, the ask, the question, capitals.
2. **Zero links in email 1**, the one MUST FIX: a first email with no link is also what Frontal does about spam placement, so no version with one is loaded.
3. **Pass 2, the subject**: length, case, clickbait, a fake reply prefix. **Pass 3, the words** of the subject and the body: spam language, words that weaken B2B copy, stock openings and asks, long dashes.
4. **Report each flag** (level, where, the matched text, the pass and check, the fix), then the verdict per version: PASS, or FIX with the number of flags. MUST FIX and HIGH are fixed before load; a MEDIUM stays only with a written reason; a LOW is advice.
5. **Print the two limits** with every result: a checker is one input and a clean scan does not promise the inbox; and the scan reads words and shape, not the offer.
6. Write `work/outbound/campaigns/<campaign>/spam-scan-<date>.md`. Campaign builder will not package while a HIGH or a link in email 1 remains.

## Frontal's rule

- Every version is scanned before load, each varying branch included, and gets PASS or FIX [1]; a draft is checked before anyone sees it, and the fixes are named [2].
- Zero links in email 1 [3], which is also part of Frontal's fix for spam placement [4]; every HIGH is fixed before load and a MEDIUM needs a reason to stay [5].
- Spam language in five patterns, the words that weaken B2B copy, and a checker as one input only [6].
- Plain text, always [7]; under 100 words with one soft ask, ending on a question [8]; subjects of 3 to 5 words that look internal, and the common mistakes [9] [10].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/spam-word-checker.md#L3
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/skills/write-copy/SKILL.md#L10
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/spam-word-checker.md#L23
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L18
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/spam-word-checker.md#L40
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L209-L235
[7]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L119-L129
[8]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L30-L40
[9]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L14-L31
[10]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L218-L226

## Output

- `work/outbound/campaigns/<campaign>/spam-scan-<date>.md`: per version, the flags and the verdict, then the result after the fixes.
- Worked example (fictional practice data): [campaign C4's scan](../../../examples/practice-company/work/outbound/campaigns/C4/spam-scan-2026-02-13.md): the first draft of email 1 had a link, a "quick question" subject of nine words and two questions (FIX, 4 flags); the fixed version passes.

## Never

- Never lets a version with a HIGH or a link in email 1 be loaded.
- Never says clean copy will fix bad placement.
- Never sends or loads anything itself.

## Hands over

None. Passed versions go to Campaign builder; poor placement goes to Deliverability (`incident.md`) and Inbox test.
