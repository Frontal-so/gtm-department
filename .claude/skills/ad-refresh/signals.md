# Ad refresh: the fatigue tables

Read by Ad refresh. From [Frontal's paid-media source at commit 31656bd](https://github.com/Frontal-so/ads-skills/tree/31656bd), with platform screens and settings made generic. Frequency is the weekly figure in `data/ads/ads.csv`; CTR is clicks over impressions; cost per thousand impressions is spend over impressions x 1,000.

**Whose move it is.** Every action in these tables is a recommendation for the person: they launch, replace, pause and retire ads in their own ad system, because spend is theirs. Ad refresh reads the figures, classes each ad and drafts the replacement brief; it changes nothing in any ad system.

## The signals, in order of urgency

| Signal | Threshold | Urgency |
|---|---|---|
| Frequency over 4.0, cold audience | Immediate action needed | Urgent |
| Frequency over 6.0, retargeting audience | Immediate action needed | Urgent |
| CTR down 20% or more from its baseline | The creative is dying | Warning |
| Cost per thousand impressions up 30% or more over 2 weeks | Your ad system is struggling to deliver efficiently | Warning |
| Cost per lead rising with the audience unchanged | Likely fatigue, once other causes are ruled out | Monitor |

A rising cost per thousand impressions with a stable audience often comes before the CTR drops; it can also be more competition in the auction, so check both.

## Frequency bands by audience type

| Audience type | Safe | Warning | Critical |
|---|---|---|---|
| Cold | 1.0 to 2.5 | 2.5 to 3.5 | over 4.0 |
| Retargeting | 2.0 to 4.0 | 4.0 to 5.5 | over 6.0 |
| Named accounts (a contact list of target accounts) | 2.0 to 5.0 | 5.0 to 7.0 | over 8.0 |

Named-account audiences tolerate a higher frequency because they are small and the repetition is intended; even so, returns fall past 5 to 6 impressions per person per week.

## B2B creative lifespan

| Creative type | Typical lifespan | Why |
|---|---|---|
| Static image | 14 to 28 days | Seen, registered, scrolled past |
| Video (under 30 seconds) | 21 to 35 days | More engaging, lasts longer |
| Carousel | 21 to 35 days | Several cards, more novelty |
| Customer video or testimonial | 28 to 42 days | Feels authentic, wears out slower |

B2B audiences are smaller, so frequency builds faster; but people pay less attention to ads at work, so each impression has less effect. Net result: a 14 to 21 day refresh cycle for most B2B campaigns.

## The weekly check (Monday)

1. **Frequency.** Flag any ad over the line for its audience type.
2. **CTR trend.** Compare this week's CTR with the two weeks before and with its baseline. Dropped 15 to 20% or more: fatigue likely. CTR stable but frequency rising: a refresh is needed within 7 days.
3. **Cost per thousand impressions.** Rising with a stable audience: your ad system is struggling to deliver; up 30% or more over two weeks: fatigue or auction competition.
4. **Classify each ad.**

| Class | Criteria | Action |
|---|---|---|
| Healthy | CTR stable, frequency under the line | Keep running |
| Warning | CTR declining, or frequency approaching the line | Draft the replacement brief now; recommend it goes live within 7 days (the person launches it) |
| Urgent | Frequency over the line, CTR down 20% or more | Recommend a replacement now, within 24 to 48 hours (the person makes the swap) |
| Depleted | 4 weeks or more running, frequency over 5.0, performance well below baseline | Recommend a pause, not another iteration: the concept is exhausted (the person pauses it) |

## Rotation

At any time, the active creative is about half proven winners, three in ten iterations on winners (same angle, a different hook, format or design) and two in ten new concepts, so a replacement is always ready when fatigue hits.

| Action | When |
|---|---|
| Check the fatigue signals | Weekly (Monday) |
| New creative variations drafted for the person to launch | Every 2 weeks |
| Recommend retiring depleted concepts | CTR down 30% or more from its peak, or frequency over 5.0 |
| Test completely new concepts | Monthly, at least |
| Refresh the whole creative library | Quarterly |

When the person rotates, this keeps what their ad system has learnt:

- Don't swap the creative inside an ad that performs: editing resets the learning.
- Launch the new ads alongside the existing ones, in the same audience.
- If the whole audience setup is depleted, start a new one with the same targeting and fresh creative.
- Pause underperforming ads: pausing is not editing, and does not reset the learning.

## By format

- **Static images** wear out fastest. A new hook text and headline on the same visual buys 7 to 14 extra days; new colours or layouts of the same concept count as new.
- **Video** lasts longer, because people engage at different points each time. A new opening hook on the same body extends its life.
