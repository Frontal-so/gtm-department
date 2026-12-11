---
name: call-review
description: Call review for the Deals agent. Reads the notes or transcript of a sales call and lays the deal out in six review fields (situation, pain, impact, a deadline or trigger, how they decide, what they will judge it on), each with the buyer's own words, a confidence and the gap still open, then the lines that matter, a read on the deal and five questions for the next call. Never invents a number, name or date. Use after every discovery or demo call.
---

# Call review: flags every gap in the deal

Tile: **Call review**, "flags every gap in the deal". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

Walking out of a call, it is easy to remember the warm parts and forget what was never said. A review against the same six fields after every call shows what the buyer actually told you, and every field where the deal still has a hole.

## When to use

- After every discovery or demo call, from its notes or transcript.
- Before a deal review, on the deals whose last call has not been reviewed.

## Reads

- `data/calls/<date>_<meeting>_<company>.md`: the call notes or transcript (messy automatic transcripts are fine).
- `data/deals.csv` and `data/meetings.csv`: the deal and the meeting.
- The account brief, when there was one (`work/replies-meetings/briefs/`).

## Steps

First run `node scripts/gtm.mjs require deals --skill call-review`. If it refuses, say why and stop: this skill follows Replies & meetings, once a campaign is recorded.

1. **Six review fields**, each read from the call:
   - **Situation**: the company, the team, the tools, how they do it today.
   - **Pain**: the real problem underneath the complaint; keep what they said apart from what the situation only implies.
   - **Impact**: what it costs them, with their numbers where they gave any. No number means a question for the next call: a pain with no cost rarely closes.
   - **A deadline or trigger**: what makes it urgent (a renewal, a busy season, a new hire, a board date). None means the deal has no natural urgency: say so.
   - **How they decide**: who decides, who has a say, who can stop it, the budget route, the steps and the timeline; whether you are talking to the person who decides or to a champion who must sell it inside.
   - **What they will judge it on**: the boxes you must tick ("it would have to...").
2. **For each field**: what we know, two to four points each backed by their own words in quotes (a paraphrase is marked as one); a confidence (high, medium, low); the gap, or "covered".
3. **"Every gap" means every one of these six fields** not fully covered.
4. **The lines that matter**: the three to five exact lines worth repeating back to them.
5. **The deal read**: where the pain is (unaware, aware, looking, has a deadline), how strong the champion is, the biggest risk, whether there is real urgency.
6. **Five questions for the next call**, written as you would ask them, aimed at the gaps.
7. Write `work/deals/calls/<date>_<company>_review.md`.

## Frontal's rule

- Read the transcript and extract the deal across six dimensions: situation, pain, impact, a critical event, the decision and the decision criteria [1].
- For each: what we know with near-verbatim quotes, a confidence, and the gap; the money quotes; the deal read; five questions for the next call [1].
- Quote real evidence; never invent a number, a name or a deadline; a clearly named gap beats a confident guess; be direct about risk [1].

Source: Frontal's public sales-agent pack.

[1]: https://frontal.so/resources/get-5-claude-code-sales-agents-for-free

## Output

- `work/deals/calls/<date>_<company>_review.md`: the six fields, the lines that matter, the deal read and five questions.
- Worked example (fictional practice data): [the review of Practice Account L044's discovery call](../../../examples/practice-company/work/deals/calls/2026-02-03_practice-account-l044_review.md): situation and judging criteria covered ("It would have to work with the handheld scanners the drivers already carry"); impact, a deadline and who decides are gaps; the call says three depots where the account file says six.

## Never

- Never adds a number, a name or a date the call did not give.
- Never names or scores the deal against an outside sales method: the six fields are the review.
- Never writes to a CRM: a field to change is listed for the person.

## Hands over

None. The gaps feed ICP fit, Follow-up and the Monday deal review (D07).
