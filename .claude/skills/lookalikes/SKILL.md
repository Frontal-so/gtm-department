---
name: lookalikes
description: Lookalikes for the Market & ICP agent. Takes your top 10 to 20 customers by one value measure, finds the attributes they share (industry, size, market, tools, growth stage), and ranks new candidate companies against that pattern, showing what each one matched, missed or left unknown and where every fact came from. Use when Account math shows you are short of accounts, or when you want new accounts shaped like your best.
---

# Lookalikes: new accounts shaped like your best

Tile: **Lookalikes**, "new accounts shaped like your best". Chip: **top 10 to 20**.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

Build lookalikes from your best customers: take the top 10 to 20, find what they share, and look for companies that match the pattern.

## When to use

- Account math shows a gap: the accounts on hand cannot carry the goal.
- A segment is running out of fresh accounts.
- You have a list of candidate companies and want them ranked against your best customers.

## Reads

- `data/customers.csv`: your customers, with `deal_value`, `value_measure` and `value`, industry, size, country, tools and funding stage.
- `data/candidates.csv`: the new companies to compare, from your own export or a search you asked for, each with the page it came from and the date read.
- `gtm/icp.md`: Company reject (an excluded industry, competitors, agencies).
- `data/do-not-contact.csv`, `data/deals.csv` and `data/accounts.csv`: customers, open deals and accounts already listed, which are removed.

## Steps

1. **Pick the top 10 to 20 customers by one value measure**: revenue, lifetime value or a satisfaction score. Say which one. With fewer than 10 customers, use them all and say the pattern rests on fewer than the method asks for.
2. **Analyse the common attributes**: industry, size, market (country or region), tools, growth or funding stage. For each, write what the top customers share and how many share it.
3. **Mark the attributes they do not agree on.** An attribute the group splits on does not drive matching; a range (size) matches inside the range.
4. **Get candidates from a source you do not own**: the person's export, or a web search the person asks for, every fact with its URL and the date read. A paid data lookup is the person's yes (decision rights). Never claim to search a company database you cannot reach.
5. **Remove** customers, open deals, competitors, accounts already listed, and anything on the ICP reject list.
6. **Score each candidate against the same matrix**: run it through Account scoring's model when the candidate carries those fields; otherwise count the matched attributes. A blank cell is unknown, not a miss, and is asked about.
7. **Rank**, and return the top matches with what each matched, missed and left unknown, and the source of every fact.
8. Stop. Adding a candidate to `data/accounts.csv` is the person's call; Account scoring then scores it.

## Frontal's rule

- Export the top 10 to 20 customers by revenue, lifetime value or a satisfaction score, and analyse their common attributes: industry, size, geography, tools, growth stage [1].
- Analyse the top 10 to 20 existing customers to reverse-engineer the ICP, and score new accounts against the same matrix [2] [3].
- Lookalike modelling from the best customers: export them, find the shared attributes (industry, size, tools, funding stage), find similar companies, check the tools match [4].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/qualify-accounts/SKILL.md#L41-L47
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/define-icp/SKILL.md#L66
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/qualify-accounts/SKILL.md#L65-L66
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/abm/account-selection-framework.md#L76-L82

## Output

- `work/market-icp/lookalike-profile.md`: the value measure, the top group, what they share and what drives matching, and the ranked candidates.
- `work/market-icp/lookalikes.csv`: one row per candidate with `rank`, `matched`, `missed`, `unknown`, `score`, `source_url`, `read_on`.
- Worked example (fictional practice data): [the practice company's lookalike profile](../../../examples/practice-company/work/market-icp/lookalike-profile.md) on 2026-01-07: all 12 customers (fewer than 20) by deal value; 15 candidates ranked, two matching all five attributes; sites are not in the candidates' export, so the skill asks for them before any is added.

## Never

- Never adds an account to `data/accounts.csv`, buys data or contacts anyone.
- Never states a fact about a candidate without its source and the date read.
- Never treats a blank as a mismatch, or guesses a missing value.

## Hands over

None as a receipt. The person chooses which candidates to add; Account scoring scores them; Account math re-runs on the new count for the quarter's plan (D02).
