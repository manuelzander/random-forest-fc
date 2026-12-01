# Overall Player Debt & Credit

## Goal
Show one reliable financial balance per player or guest across all seasons, without redesigning the page or changing football statistics.

## Confirmed current behaviour
- The Debt page currently loads either current-season records or one selected archived season, but reads the same saved credit in either case.
- Net Balance is calculated as credit minus the loaded charges; the season picker also disables credit editing when an archive is selected.
- There are currently 26 live fixtures and 76 archived fixtures, with no fixture IDs appearing in both stores; archived signups already exceed 1,000 rows.

## Changes
1. **Make the Debt tab independent of season selection.** Always combine current and all archived schedules and signups. Keep the existing summary cards, table, player details and green export actions; mark the financial section with a quiet “All seasons” label.
2. **Count credit once per account or guest.** Calculate each overall balance as saved credit minus all chargeable games across all seasons. Include people with nonzero credit even if they have no chargeable games, so prepaid credit is not omitted. Preserve guest identification by ID, with the existing normalized-name fallback for orphaned records.
3. **Keep existing charging rules.** Preserve game-specific costs, the £93.60 legacy fallback, small/big pitch capacity, late-dropout charges and the existing waitlist debt exemption. This work does not change who pays, when scheduled games enter the calculation, or how cancellations work.
4. **Retain clear history.** Show all chargeable games in date order in the detail popup, including the year so seasons are distinguishable, plus pitch, cost and dropout status. Both summary and individual CSV exports use these same overall figures.
5. **Keep credit editing available to admins.** Selecting an old season must not disable editing in this all-season tab. Edits still update the existing saved credit once, with totals and open details refreshed afterward.
6. **Leave football time travel unchanged.** Rankings, trophies, games, schedules and season-specific player statistics continue following the season picker; scope this change to Player Debt & Credit.

## Technical approach
- Remove the archive-season dependency from `AdminDebtManagement` and its wiring in `Admin.tsx`.
- Fetch both live and archived financial inputs with pagination and stable ordering, then join them to current player, guest and credit records.
- Aggregate by stable identity, not by season; defensively deduplicate fixtures/signups across stores so an archived copy cannot create a second charge.
- Keep aggregation in a testable helper alongside the existing debt utilities, preserving the current financial rules rather than replacing them with active-roster rules.
- No new tables, credit resets, balance transfers, data migrations or access-policy changes are planned.

## Verification
- Add focused tests: £100 credit minus £60 archived charges and £20 live charges must give £20, with £100 total credit counted once.
- Test credit-only accounts, repeat participants across seasons, duplicate source records and guest identity fallback.
- Test that chargeable late dropouts still owe and exempt waitlist signups still owe £0; verify variable costs and the legacy fallback.
- Verify as a signed-in admin using actual records: switch between current and archived seasons and confirm the Debt tab totals stay identical while football views still change.
- Check a participant appearing in both seasons, their dated detail rows and CSV totals; verify credit edits save and read back correctly using a controlled test account without changing a real player's balance.
- Check desktop/mobile layout and app error logs before completion.
