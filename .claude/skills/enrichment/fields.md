# Enrichment: the fields and the never-invent rules

Reference for the Enrichment skill.

## Two levels

| Level | What it fills | Where from | Cost |
|---|---|---|---|
| Basic | Company facts | The company's own site, press releases, job posts, public profiles, read with web search and fetch | none |
| Full | Contact data: work email and its verification status as the tool reports it, current title, seniority, profile URL, time in role | The person's own export, or a connected data tool after the person's yes | usually spends; say the cost per record, or "unknown" |

## The columns

Company: `company_name`, `company_domain`, `industry`, `employee_count`, `sites`, `revenue`, `revenue_source`, `revenue_date`, `funding_stage`, `last_funding_date`, `tools` (the tools the company uses, from job posts or public pages), `hq_location`, `recent_news` (dated), `tier` (copied from Account scoring).

Contact: `first_name`, `last_name`, `email`, `verification_status`, `verified_on`, `title`, `role` (buying role), `seniority`, `profile_url`, `time_in_role`.

Notes: `signal_note` (one sentence, Tier 1 and 2 rows only), a `<field>_note` for any field left blank and why, `source` per row.

A Tier 1 account gets a deeper pass: recent news, interviews with its leaders, stated priorities, competitive moves. That is what makes a first line specific.

## Never invent

- Never guess an email from a name pattern and show it as found.
- Never fill a field you did not read somewhere: leave it blank and say why.
- Revenue stays blank unless a source states a figure; then the source and the date of the figure go with it. Never estimate it.
- The tier is copied from Account scoring, never scored again here.

## Spreadsheet safety

A cell whose text starts with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading apostrophe, so it opens as text, never as a formula.

## Before any step that spends

Show the person: how many records, which fields, which tool, and the cost per record if the tool states one (otherwise "unknown"). Wait for a yes. Run about 10 records first and show them before the rest.
