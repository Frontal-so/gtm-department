---
name: retargeting-lists
description: Retargeting lists for the Content & ads agent. Before any paid campaign launches, checks that every retargeting list it will need exists in your ad systems (site visitors at 30, 90 and 180 days; pricing or demo page visitors at 30 and 90; video viewers at 50% and 97%; ad engagers; company page visitors; lead form openers who did not send), and that people who already became leads or customers are excluded. Missing lists are drafted for the person to make; the launch steps of Paid social stop until the person confirms they exist. Reads your audience file; makes nothing in your ad system. Use before the first campaign in any ad system, before every new campaign, and when a new source of warm visitors appears.
---

# Retargeting lists: set up before any campaign

Tile: **Retargeting lists**, "set up before any campaign". Chip: **before launch**.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

The people who visited your pricing page, watched most of a video or opened a lead form and left are the warmest audience you will ever pay to reach. Where your ad system's lists only collect from the day they are made, a list made a month late has lost that month for good. So the lists go in first, before launch, and the campaign waits for them. This skill checks your audience file against the lists you need, drafts the missing ones, and holds the launch steps until you say they exist.

## When to use

- Before the first paid campaign in any ad system, search or social.
- Before every new campaign: Paid social's launch steps start here.
- When a new source of warm visitors appears (a new video, a new lead form, a new pricing or demo page).

## Reads

- `data/ads/audiences.csv`: every audience, its `type` (cold, retargeting or exclusion), `source`, `window_days`, `created_on`, `size`, `size_on` and `status`.
- `data/ads/ads.csv` and `data/ads/budgets.csv`: which campaigns run or are planned, and their formats (a video ad needs the video viewer lists; a lead form needs the form opener list).
- The person's word on the campaign about to launch, if it is not in the files yet.

## Steps

1. **Which launch.** Name the campaign about to launch, its ad system and its formats. If none is planned, run the check anyway: the lists are cheap and the days are not.
2. **The lists to have before launch.** Check `data/ads/audiences.csv` for each list below that the campaign's ad system offers, by `source` and `window_days`:

   | List (`source`) | Windows (days) | Needed when |
   |---|---|---|
   | `site visitors` | 30, 90 and 180 | always |
   | `pricing or demo page visitors` | 30 and 90 | always |
   | `video viewers 50%` | 30 and 90 | the campaign runs video |
   | `video viewers 97%` | 30 | the campaign runs video |
   | `ad engagers` | 90 | the campaign runs on a social network |
   | `company page visitors` | 180 (or the longest the system keeps) | you have a company page there |
   | `lead form openers` (opened, did not send) | 90 | the campaign uses a lead form |
   | `message ad clickers` | 90 | the campaign uses message ads |

   Each list is present (with its `created_on`, `status` and `size` as read on `size_on`), or missing. A list with status `building` counts as present; it is filling.
3. **The exclusions.** Every campaign excludes people who already became leads and your existing customers (rows of type `exclusion`): retargeting people who already converted spends on the wrong step. A missing exclusion is listed with the lists.
4. **Draft what is missing.** One line per missing list or exclusion, in the columns of `audiences.csv` (with `created_on` and `size` left for the person), so the person can make each in their ad system and add the row.
5. **Hold the launch.** If anything is missing, the output says the launch steps wait, and Paid social drafts no launch plan, until the person confirms the lists exist (a line for their confirmation and its date, left blank). If nothing is missing, say so and release the launch steps.
6. **Say what late costs.** For each list made after a campaign started, say that where the ad system collects only from the day a list is made, the days between are lost to it; ask the person to check how their own ad system works rather than assume it.
7. Write `work/content-ads/ads/<YYYY-MM-DD>_retargeting-lists.md`.

## Frontal's rule

- Set up all retargeting audiences immediately, before launching any campaigns; where the lists collect only from the moment they are made, a 90-day visitor list made three months late has lost three months that can never be recovered [1].
- Make all of them before launch: site visitors at 30, 90 and 180 days; video viewers at 50% (30 and 90 days) and 97% (30 days); ad engagers at 90 days; company page visitors or followers at 180 days or lifetime; lead form openers who did not send at 90 days; demo or pricing page visitors at 30 and 90 days; message ad clickers at 90 days [1].
- Exclude people who already converted from every campaign, and existing customers from cold campaigns [1].
- In the first month: cold campaigns on the core problem and offer, and all retargeting audiences set up; retargeting with case studies follows in months 2 and 3 [1].

Frontal paid-media source, commit 31656bd: https://github.com/Frontal-so/ads-skills/tree/31656bd

[1]: https://github.com/Frontal-so/ads-skills/tree/31656bd

## Output

- `work/content-ads/ads/<YYYY-MM-DD>_retargeting-lists.md` (a second run the same day adds `-v2`; nothing is overwritten): the campaign about to launch, each list and exclusion present or missing with its row in `audiences.csv`, the drafted rows for the missing ones, the launch hold (or its release), and a blank line for the person's confirmation.
- Worked example (fictional practice data): [the practice company's retargeting lists on 2026-02-13](../../../examples/practice-company/work/content-ads/ads/2026-02-13_retargeting-lists.md), before the first social campaign A1 (image, video and a lead form). The four lists made on 2026-01-20, before search campaign S1, are present (site visitors and pricing or demo page visitors at 30 and 90 days), and so is the customer exclusion; seven lists and the lead exclusion are missing, so A1's launch steps wait. The practice owner made them that day and launched A1 on 2026-02-16.

## Never

- Never creates, edits or deletes an audience or a list in an ad system, and never launches a campaign: the person makes the lists and decides the launch.
- Never says that every ad system's lists collect only from the day they are made: it asks the person to check their own.
- Never releases a launch with a list missing unless the person says, in the chat, to go ahead without it.

## Hands over

None as a receipt of its own. The launch hold goes to the person and to Paid social; the lists' sizes feed D11, the monthly channel review (hand-over "Channel results": scale, fix or stop), whose steps sit in the agent file `.claude/agents/content-ads.md`.
