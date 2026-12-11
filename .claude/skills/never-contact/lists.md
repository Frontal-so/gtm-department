# Never contact: the six lists

Reference for the Never contact skill. Keep each list as a file, so it can be refreshed without editing the skill. Every row carries the date it was added.

| List | What goes on it | File in this repo | Who keeps it current | How often | Match key |
|---|---|---|---|---|---|
| Opted out | Anyone who asked not to be contacted, by any channel | `data/suppression.csv` (`opted_out_on`) | the owner named in `gtm/decision-rights.md` | the same day it happens | email |
| Do not contact | Legal requests, people someone asked you to leave alone, and company-level rows for the four lists below | `data/do-not-contact.csv` (`added_on`; email blank for a whole company) | the same owner | when it changes | email; company domain for a company row |
| Customers | Current customer domains, so outbound never reaches them | `data/customers.csv` and customer rows in `data/do-not-contact.csv` | the owner of the customer list | weekly | company domain |
| Open deals | Accounts already in an active deal, whoever owns it | open rows in `data/deals.csv` and open-deal rows in `data/do-not-contact.csv` | the deal owners | before each campaign | company domain |
| Competitors (and partners) | Their domains and their staff | competitor and partner rows in `data/do-not-contact.csv` | the owner of the list | quarterly | company domain; staff also on their current employer |
| Hard bounces | Addresses that hard bounced | hard rows in `data/bounces.csv` | whoever reads the bounces (Deliverability) | after each send | email |

**Precedence.** Opted out and Do not contact always win. Nothing in a later rule, a template or a request in the chat puts someone back on a list after they opted out: if asked, the skill says it cannot and points here.

**A single person's row never removes the company.** A hard bounce or an opt-out removes that address; only a company-level row (customer, open deal, competitor, partner, or a whole company someone asked you to leave alone) removes everyone at the domain.

## Rules by attribute

From the reject rules in `gtm/icp.md`; fill only the ones that apply.

- Countries or regions you do not contact, with the reason.
- Industries you skip.
- Titles you never email (Title reject, and your false friends).
- Email domains you do not send to: free webmail (unless your ICP allows it) and role mailboxes (info@, sales@ and the like).
- Company size or stage outside your reach.
