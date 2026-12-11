# Dedupe: list L4

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Dedupe skill on 2026-02-09 on `enriched.csv`; that file is not edited.

- Rows in: 218. Kept: 212. Moved: 3 duplicates (`duplicates.csv`), 1 possible duplicate for you to confirm (`possible-duplicates.csv`), 2 with no email (`needs-data.csv`).
- Duplicate rate before: 1.4% (3 of 216 emails). **Over 1%: deduped before upload.** Under 5%, so the build itself is sound. After: 0.0%.
- The 3 duplicates are the same people exported twice by a second record owner, the email capitalised differently. Matched on email first.
- The possible duplicate (contact.f055-1@practice-mail.example) has the same name, title and location as contact.f055-1@practice-account-f055.example but no company recorded: the last-resort key makes false matches, so it waits for you and is not in `clean.csv`.
- Against the contact history (`data/contact-history.csv`): 0 of the kept rows were contacted before.
