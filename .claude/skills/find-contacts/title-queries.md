# Find contacts: writing one title query per role

Reference for the [Find contacts](SKILL.md) skill, whose sources it uses. A query is written for the person to run in their own contact tool; this repo never searches a people database itself.

## The operators

| Operator | Writes | Example |
|---|---|---|
| AND | both terms | `Director AND Operations` |
| OR | either term | `COO OR "Chief Operating Officer"` |
| NOT | leave a term out | `Manager NOT assistant` |
| Quotes | the exact phrase | `"Head of Service"` |
| Parentheses | a group | `(COO OR "Operations Director") AND logistics` |

Most tools take these in the title, company and keyword fields only; there are no wildcards, so spell out each variant.

## One query per role

1. **Synonyms joined by OR**: every way your buyers write the role, from Title accept in `gtm/icp.md`.
2. **Function and seniority joined by AND**: the function the problem sits in, and the level that owns it.
3. **Junk titles cut by NOT**: the Title reject list (intern, assistant, coordinator, student, trainee, part-time, retired, aspiring, freelance, volunteer) and your false friends.
4. **Exact phrases quoted.**
5. **Short and shallow**: two or three levels of brackets at most; a long query breaks quietly in most tools.

## One search per role, never one combined search

The buying group is four searches: the economic buyer, the champion, the evaluator or user, and the blocker. Save each as its own list and tag every contact with its role.

## When a search returns too many

Split it, and run each part as its own search:

1. by region;
2. by industry (the same title across industries);
3. by size band (one band in two);
4. by seniority (one search per level);
5. by a recent-change filter (changed jobs lately, time in the role).

## Worked example (fictional practice data)

The four queries for the practice company's list L4 (field services), from its Title accept, are in [`work/lists/L4/gaps.md`](../../../examples/practice-company/work/lists/L4/gaps.md); the technical evaluator query found nobody at any of the 70 accounts.
