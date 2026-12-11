# Spam scan: the three passes

Reference for the Spam scan skill. Each version is read three times: the shape of each email, then the subject line, then the words of the subject and the body. Shape comes first because a link in a first email or a page of styled text weighs more with a filter than any one word. The checks come from Frontal's cold email copy guides (cited below) and this repo's own house rules; add the words your own replies and placement tests show up, with the date.

## The levels

| Level | What happens to the version |
|---|---|
| MUST FIX | Not loaded anywhere until it is fixed. One check has this level: a link in email 1 (0 links in email 1) [1]. |
| HIGH | Fixed before load [2]. |
| MEDIUM | Stays only with a reason written beside it [2]. |
| LOW | Advice for the person. |

## Pass 1: the shape of each email

| Check | The rule | Level |
|---|---|---|
| A link in email 1 | None at all: no link, no tracked link, no link in the signature [1] | MUST FIX |
| Styling and images | Cold email goes out as plain text, always [3]: no styled layout, no image, no image signature | MEDIUM |
| Length | Under 100 words, ideally 60 to 90 [4]; Sequences writes 80 or fewer | LOW |
| The ask | One ask, and a soft one: interest, not time ("Worth exploring?" rather than "Got 15 min?") [4] [5] | MEDIUM for a time ask or a second ask |
| The question | The email ends on one question [4]; more than one question mark splits the reply | MEDIUM |
| Shouting | Words in capitals and spammy punctuation [6] [7] | MEDIUM |

## Pass 2: the subject line

Frontal's four rules for a subject [7]: short, 3 to 5 words; clear, not clickbait; it looks like a colleague wrote it (lower case, no spammy punctuation); it belongs to the reader's world.

| Check | Level |
|---|---|
| Over 5 words | LOW |
| Title Case, capitals or an exclamation mark | LOW |
| Clickbait or a pitch in the subject ("Last chance!", "Grow your revenue 10x", "Free trial offer") [7] | HIGH |
| A fake "Re:" or "Fwd:" on a first message (Sequences) | HIGH |

## Pass 3: the words, in the subject and the body

**Spam language** [8], each one HIGH. A single word does not decide where a message lands, but clusters of deceptive or high-pressure language add risk and weaken replies [8].

| Pattern | Examples to review |
|---|---|
| Urgency and pressure | "Act now," "Limited time," "Urgent," "Don't miss out," "Expires soon" |
| Money and offers | "Free," "Discount," "Cash," "Save big," "Double your," "Earn $," "100% free" |
| Too good to be true | "Guarantee," "No obligation," "Risk-free," "Winner," "Congratulations" |
| Salesy language | "Buy now," "Order today," "Click here," "Call now," "Subscribe" |
| Suspicious | "This isn't spam," "You've been selected," "Dear friend," "As seen on" |

**Words that weaken B2B copy** [9], each one MEDIUM: "optimize," "streamline," "save time," "save money," "leverage," "synergy," "cutting-edge," "best-in-class". Everyone uses them, so they do not stand out.

**Stock openings and asks**, each one MEDIUM: an email about the sender rather than the reader [6]; "Helping {{company}} with growth", too obviously a pitch [6]; "Quick call?" and its cousins such as "quick question", overused [6]; a generic compliment ("Loved your post about leadership!") [10]; "industry leaders like yourself" sent to everyone [11].

**Long dashes**, HIGH: this repo writes no en or em dash anywhere, and a draft that holds one reads as machine-written.

## The verdict, per version

Each flag: the level, where (the line, or "subject"), the matched text, the pass and check, and the fix. Then PASS, or FIX with the number of flags. A MUST FIX or a HIGH is fixed before the version is loaded anywhere; a MEDIUM stays only with its written reason; a LOW is advice.

## Two limits, printed with every result

- A checker's findings are one input: review misleading or high-pressure phrasing, then the setup, the list and placement; a clean scan does not promise the inbox [12].
- A version can pass every check and still have nothing worth replying to: the scan reads words and shape, not the offer. Bad placement with clean copy goes to Deliverability (`incident.md`) and Inbox test.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/spam-word-checker.md#L23
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/spam-word-checker.md#L40
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L119-L129
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L30-L40
[5]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L203
[6]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L218-L226
[7]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L14-L31
[8]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L209-L223
[9]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L225-L227
[10]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L195-L198
[11]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L22-L26
[12]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/copywriting/copywriting-principles.md#L235
