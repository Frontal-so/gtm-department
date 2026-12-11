# Deliverability: reading an incident, file by file

Reference for the Deliverability and Inbox test skills, and the evidence behind a D04 receipt (pause, limit or restart). It is laid out in the order this repo reads its files: first what changed, then the bounce file, the list behind the campaign, the placement tests and the mailboxes, then the three options the receipt puts to the person.

Who does what: the skills read files and prepare the receipt. The one action Claude Code takes alone is the stop under the bounce gate (and, with a connected sending tool and the standing safety rule on, the pause that goes with it). Every other pause, every limit, restart, delisting request or new domain is the person's, in their own tools.

## 1. First, what changed

Before picking a cause, answer five questions from the files (Frontal's investigation questions [1]):

1. **What changed?** The list, the copy, the volume or the timing. Compare the campaign's row in `data/campaigns.csv` and its sequence with the week before.
2. **When did it start?** The first date in `data/sends.csv` where the rate moves.
3. **Which sending domains?** All of them, or some: group the sends by sender in `data/mailboxes.csv`. All of them points at the setup or something every campaign shares; one campaign points at its own list, targeting or copy.
4. **What do the numbers show?** Bounces from `node scripts/gtm.mjs bounce-check`, placement from `data/placement.csv`, replies from `node scripts/gtm.mjs reply-rates`.
5. **Anything outside?** Holidays, news, an industry event.

## 2. The bounce file (`data/bounces.csv`)

`bounce-check` reads the latest 7 days of daily counts per campaign and returns a band: under 2% healthy, 2 to 5% a warning, over 5% the stop (Frontal's bounce bands [2]); over 10%, Frontal treats the list as poisoned [3].

Then read the codes, which `node scripts/gtm.mjs incident` counts for the receipt:

| In `bounce_code` | What it is | What it points to |
|---|---|---|
| 5xx, a hard bounce | A permanent failure: the address is invalid [4] | Most are 5.1.1 (no such mailbox): the list [3]. The address goes to `data/do-not-contact.csv` and is never tried again [4]. |
| 5.7.x | A refusal by the receiving side's policy | A mail security gateway [3]. A verifier cannot see a gateway's policy, so verifying again will not help: those rows come out of the mixed send. |
| 4xx, a soft bounce | A temporary failure at the receiving server [4] | The sending tool retries it [4]; a run of them points at sender reputation [3]. |

The receipt's recommendation follows the larger share of the codes. Without codes, it says the cause is not known and asks for them.

## 3. The list behind the campaign

- **Its verification**: the 90% gate's record in `work/state/gates.json` and Verify's `to-reverify.csv`. Catch-all and unknown results never count as verified [5].
- **Its age**: Data age flags rows verified more than 6 weeks before the send [6].
- **Its grade**: a list behind a campaign whose bounces pass 2% is graded again with List grade [7].

## 4. Placement (`data/placement.csv`)

Inbox test reads where the seed mailboxes put the mail. Frontal's reading: under 70% in the inbox is a real deliverability problem; over 85% means the cause is the copy or the targeting, not the sending setup [8].

When mail lands in spam, check, in Frontal's order [9]: the four domain records (MX, SPF, DKIM, DMARC); domain forwarding; mailboxes warmed for 2 to 3 weeks; daily volume within the mailbox provider's own limit (read on the provider's page, as the person's tool shows it); the content (Spam scan: trigger words, links, styling); any blocklist listing; a custom tracking domain; a profile picture on every mailbox. Cold email goes out as plain text [10].

## 5. The mailboxes (`data/mailboxes.csv`)

- **Warm-up mail landing in spam**: check the domain records, the domain's age (very new domains need longer), lower the warm-up volume for a while, check for a blocklist listing [11].
- **A sending domain on a blocklist**: sending from that domain stops; find which list it is on and follow that list's own removal steps; fix the cause before anything resumes; listed on several, treat the domain as burned and set up a new one [12]. Frontal's age rule for the choice: a domain under 30 days old is replaced, one over 90 days with a good history is repaired after 7 days without sending [13]. A new domain needs two weeks or more of warm-up, so the person orders it the day they decide [13].

All of these are the person's moves in their own tools; the skill writes them into the receipt as options.

## 6. The three options on the receipt

- **Pause**: the campaign stays stopped. The list is verified again and only verified rows are kept; hard bounces go to `data/do-not-contact.csv`; gateway rows come out.
- **Limit**: once the cause is fixed, the campaign comes back at a lower volume and climbs. Frontal's default ramp [14]: day 1 the campaign is paused, day 2 the issue is fixed, days 3 to 5 at 50% of the volume, days 6 to 8 at 75%, days 9 to 11 at 100%, then full volume with the reads continuing. Where the codes point at reputation, the receipt proposes half the volume for two weeks [3]; after a total failure, a restart at a quarter of the volume with copy that has already worked [15].
- **Restart**: `node scripts/gtm.mjs restart <id> --limit <sends a day>`, which asks first and starts a fresh 7-day reading from that date.

## 7. After the incident

Judge a fix only after 7 days and 200 or more sends [16], and propose the cause as a lesson for Quarterly review, so the next incident starts from it.

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L217-L224
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L209-L211
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L22-L24
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L295-L300
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L326
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L22
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L34
[8]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L17
[9]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L144-L154
[10]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L129
[11]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L122-L130
[12]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L166-L177
[13]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L30
[14]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L196-L205
[15]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L42
[16]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L44
