# Decision log

One entry per decision receipt. Claude Code adds entries with the decision blank; only you fill "Your decision" (by hand, or through `node scripts/gtm.mjs decide`, which asks first). Every agent reads this log, so a call you made in one stage is known in the next. At each check date, the next review reads what happened and writes it under "Outcome at the check date".
