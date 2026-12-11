---
name: reader-test
description: Reader test for the Reporting & ops agent. Before the person trusts the Signals reader on their own accounts, prepares a sheet of at least 100 real evidence records for them to label by hand (blind to the reader), runs the reader on the same records on a smaller and a larger Claude model, and scores each run against the labels with node scripts/gtm.mjs reader-score - exact match, precision and recall. Under 100 labels the reader stays unverified on your list. Whether the smaller model stays is the person's call. Use before relying on the morning signals, and again after the signal types change.
---

# Reader test: label 100 signals before you trust it

Tile: **Reader test**, "label 100 signals before you trust it". Chip: **100 labels**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

The morning signals look right when you skim them. That is an impression, not a measurement. The person labels a hundred records by hand, the reader labels the same ones, and the scores say how far to trust it on this list.

## When to use

- Before the person relies on Signals' morning read for act calls on their own accounts.
- Again after the signal type list or the read step changes, or when the reader is moved to another model.

## Reads

- `data/reader-labels.csv`: `record_id`, `company`, `evidence_text`, `source_url`, `read_on`, `human_signals`, `labelled_by`.
- The signal type list, [signal-types.md](../signal-check/signal-types.md), and Signals' read step (Morning sweep, step 5).
- `gtm/metric-definitions.md`: `reader_agreement`, the points within which the smaller model may stay (blank until the person sets it).

## Steps

1. **Prepare the sheet**: 100 to 200 real evidence records from the person's own watched accounts (one record is what changed on one account: a posting, a page change, a headline), taken from Signals' saved snapshots or added by hand. Fill `record_id`, `company`, `evidence_text`, `source_url` and `read_on`; leave `human_signals` and `labelled_by` empty.
2. **The person labels, by hand**, without seeing any reader output: for each record, the signals they see, by their names in the type list, semicolons between several, blank when there is none, and their role in `labelled_by`. A blank label counts: a reader that finds a signal in an empty record is wrong. The tile says "signals"; the labels sit on records, each holding none, one or several.
3. **Run the reader on the same records**, without the labels: Signals' read step on each `evidence_text`, writing `record_id,predicted_signals` to a CSV. Run it twice, as two subagent runs, one on a smaller Claude model and one on a larger (for example `work/reporting-ops/reader-test/<date>-run-1.csv` and `<date>-run-2.csv`).
4. **Score**: `node scripts/gtm.mjs reader-score --predictions <run 1>,<run 2>`. Per run: exact match (the signals found equal the signals labelled, an empty set included), precision (of the signals found, the share the person also labelled), recall (of the signals labelled, the share found). It refuses a labels file with any row lacking `labelled_by`.
5. **Under 100 labels** the scores are printed with "the reader stays unverified on your list". Until 100 labels are scored, say so wherever the reader's signals drive an act call.
6. **Read the differences**: the records where a run and the labels disagree, grouped by signal type, and which evidence rule in the type list the reader misapplied. A change to the type list or the read step is a proposal for the person.
7. **The model call**: Frontal keeps the smaller model if it lands within a couple of points of the larger. The person sets those points as `reader_agreement` (a guarded edit); until then, both scores are shown and the choice is theirs.

## Frontal's rule

- Verify the reader against records labelled by hand: exact match, precision and recall per model, on 100 to 200 real records; label a hundred before trusting the reader on your own list; the smaller model stays if it lands within a couple of points of the larger [1].
- The scores: exact match is set equality; precision is true over true plus false positives; recall is true over true positives plus misses [2]; label 100 to 200 real records first [3].
- This repo's choices: the scorer is a Node standard-library port of the method (the source's own model-calling script is not shipped); the source's cost column and cost line are left out; the agreement points are the person's, blank by default.

[1]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/README.md#L255-L264
[2]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/evals/agreement.py#L19-L31
[3]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/evals/agreement.py#L1-L4

## Output

- `work/reporting-ops/reader-test/<date>.md`: per run, records scored, exact match, precision, recall, records missing from the run; the gap between the two runs and the agreement points if set. The two run files sit beside it.
- Practice company: 100 fictional labelled records are in [data/reader-labels.csv](../../../examples/practice-company/data/reader-labels.csv) (job postings, funding rounds, new leaders, layoffs and market expansions, three in ten with no signal at all). No practice scores ship: made-up scores for two models would read as a claim about Claude models. Run steps 3 and 4 on these labels yourself to see the test work.

## Never

- Never fills in, suggests or pre-sorts a label: the person labels blind, or the test grades itself.
- Never calls the reader verified under 100 labels.
- Never states usage or cost figures for a run.
- Never switches the reader's model or changes the type list without the person's choice.

## Hands over

None. The scores go to the person, who decides which model reads the morning signals; Signals uses the result.
