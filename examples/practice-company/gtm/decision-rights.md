# Decision rights: who decides what

> Practice company: fictional practice data. Not a result, not a benchmark.

Claude Code prepares; the practice owner decides. The guard (`scripts/hooks/guard.mjs`) asks or refuses on the actions below in every permission mode but Bypass permissions, which you should never use with this repository (`docs/guard.md`), and a scheduled prompt is never a yes. Any edit to this file asks first.

| Action | Who decides | How it holds |
|---|---|---|
| Read, score, draft and write outputs under `work/` | Claude Code prepares | allowed |
| Write a decision receipt | Claude Code prepares; the decision field stays blank | the guard refuses any edit that fills or changes it |
| Record a decision | The practice owner | `node scripts/gtm.mjs decide` asks first; or typed in the receipt by hand |
| Change the ICP or the metric definitions | The practice owner | asks; the edit voids the agreement until it is agreed again |
| Change the forecast or this file | The practice owner | asks |
| Send, launch, resume or schedule a campaign, or load leads into one | The practice owner | refused below 90% verified, over 5% bounces, or for a campaign not built here; otherwise asks |
| Send one email or message | The practice owner, or the rep who owns the account | asks; refused to anyone who opted out or is named on the do-not-contact list; to someone at a do-not-contact company (a customer, an open deal) it asks and says so |
| Create a campaign | The practice owner | only paused or as a draft; asks |
| Restart a campaign stopped for bounces | The practice owner | `node scripts/gtm.mjs restart` asks first |
| Take anyone off the opt-out or do-not-contact list | The practice owner, by hand | the guard refuses it from Claude Code |
| Spend credits, write to the CRM, change ad spend | The practice owner | asks |
| Commit or push | The practice owner | asks |
| Pause a campaign whose bounces passed 5% | The standing safety rule below | allowed alone only while the rule is on |

## Standing safety rule

On. Approved by the practice owner on 2026-01-06 with `node scripts/gtm.mjs standing-rule approve`, in the setup chat. The rule reads: "Pause a campaign through the connected sending tool once its bounce rate over the last 7 days passes 5%, then hand pause, limit or restart to me as a D04 receipt." It applies only where a sending tool is connected and a daily bounce check runs; without one, a campaign over 5% is flagged and the practice owner is asked. It can be turned off at any time with `node scripts/gtm.mjs standing-rule revoke`.

## Owners

Who owns each kind of work, by role. Receipts propose these owners; the practice owner confirms or changes them.

| Work | Owner role |
|---|---|
| Signals marked act | the rep for the segment: Rep 1 logistics, Rep 2 field services, Founder wholesale |
| Positive replies | the rep for the segment, as above; Rep 3 takes wholesale replies from 2026-02-02 |
| List quality and sending | Practice owner |
| Deals that need help | Practice owner |
| Forecast and board memo | Practice owner |

## Connector tools that only read

None listed: the practice company has no connector.
