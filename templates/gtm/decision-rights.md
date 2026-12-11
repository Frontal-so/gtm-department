# Decision rights: who decides what

Claude Code prepares; you decide. The guard (`scripts/hooks/guard.mjs`) asks or refuses on the actions below in every permission mode but Bypass permissions, which you should never use with this repository (`docs/guard.md`), and a scheduled prompt is never a yes. Any edit to this file asks you first. See `examples/practice-company/gtm/decision-rights.md` for a filled one (fictional practice data).

| Action | Who decides | How it holds |
|---|---|---|
| Read, score, draft and write outputs under `work/` | Claude Code prepares | allowed |
| Write a decision receipt | Claude Code prepares; the decision field stays blank | the guard refuses any edit that fills or changes it |
| Record a decision | You | `node scripts/gtm.mjs decide` asks first; or type it in the receipt yourself |
| Change the ICP or the metric definitions | You | asks; the edit voids the agreement until you agree again |
| Change the forecast or this file | You | asks |
| Send, launch, resume or schedule a campaign, or load leads into one | You | refused below 90% verified, over 5% bounces, or for a campaign not built here; otherwise asks |
| Send one email or message | You | asks; refused to anyone who opted out or is named on the do-not-contact list; to someone at a do-not-contact company (a customer, an open deal) it asks and says so |
| Create a campaign | You | only paused or as a draft; asks |
| Restart a campaign stopped for bounces | You | `node scripts/gtm.mjs restart` asks first |
| Take anyone off the opt-out or do-not-contact list | You, by hand | the guard refuses it from Claude Code |
| Spend credits, write to the CRM, change ad spend | You | asks |
| Commit or push | You | asks |
| Pause a campaign whose bounces passed 5% | The standing safety rule below | allowed alone only while the rule is on |

## Standing safety rule

Off. Editing this section turns nothing on, and nothing is paused without you; `node scripts/gtm.mjs status` says whether the rule is on.

To turn it on, say so in the chat and approve `node scripts/gtm.mjs standing-rule approve`, which records your words and the date. The rule reads: "Pause a campaign through the connected sending tool once its bounce rate over the last 7 days passes 5%, then hand pause, limit or restart to me as a D04 receipt." It applies only where a sending tool is connected and a daily bounce check runs; without one, a campaign over 5% is flagged and you are asked. Turn it off at any time with `node scripts/gtm.mjs standing-rule revoke`.

## Owners

Who owns each kind of work, by role. Receipts propose these owners; you confirm or change them.

| Work | Owner role |
|---|---|
| Signals marked act | (yours to name) |
| Positive replies | (yours to name) |
| List quality and sending | (yours to name) |
| Deals that need help | (yours to name) |
| Forecast and board memo | (yours to name) |

## Connector tools that only read

The guard asks before any connector call it cannot place as a plain read. List here, one per line between backticks, the full names of connector tools you have checked only read data; those pass without asking. Leave it empty if you are not sure.

None listed.
