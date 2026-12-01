# Architecture rules
- Player Debt & Credit aggregates live and all archived financial records in `src/utils/overallDebt.ts`, independently of the season picker; one stable account/guest credit is applied once to prevent cross-season double counting.
- Overall financial aggregation preserves signup-order charging, including dropouts, separately from active-roster placement; promotion must not silently change existing payment policy.
