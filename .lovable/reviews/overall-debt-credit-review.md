# Overall Debt & Credit — Code review

## Verdict
The new Debt tab correctly combines seasons and applies each saved credit balance once in its tested calculation. It is **not yet consistent across the whole app**, and existing merge/delete actions can damage the financial history it relies on.

No application code, dependencies, balances or records were changed during this review.

## What passed
- **11 regression tests:** ten overall-finance tests and one roster test. These cover credit counted once, prepaid accounts, live/archive duplicates, guest identity, claimed guests, late dropouts, waitlist exemption, variable costs, zero-cost games and the £93.60 fallback.
- All seven input queries on the Debt tab use pagination. This matters now: archived signups contain **1,009 rows**, already beyond the default 1,000-row limit.
- The Debt tab no longer takes a season parameter. Credit saves check that a row was actually updated; successful saves reload the totals and selected details.
- Current → archived → current season switching worked on desktop and phone-sized screens. Football cards changed seasons, with no captured runtime errors.
- The latest build log reports success.

## Database reconciliation
Read-only checks found **104 fixtures** and **1,389 signups** across both stores, with no duplicate fixture/signup IDs, no missing referenced players or guests, and no accounts linked to multiple current player records.

An independent calculation using the retained signup-order charging policy gives:

| Measure | Expected amount |
| --- | ---: |
| Chargeable signups | 1,353 |
| Total debt | £9,696.70 |
| Saved account + unclaimed-guest credit | £1,599.84 |
| Overall net balance | −£8,096.86 |

These are database-derived reference figures, **not values read from the signed-in Debt screen**. Eight chargeable rows are dropouts. The debt includes **£105 for 15 upcoming-game signups**, preserving the approved existing charging policy rather than changing when charges appear.

## Confirmed problems

### 1. Guest merges/conversions can strand historical debt or lose credit — high priority
The deployed merge operation moves only live signups, transfers positive credit only when the target player has an account, then deletes the guest regardless.

- Merging a guest with archived signups leaves those charges attached to the deleted guest identity rather than the recipient. The recipient can receive the credit without the archived debt.
- “Create player from guest” creates a player without an account. The merge therefore has nowhere to save the guest's credit, but deletes it and reports that the credit transferred.
- Negative guest credit is also not transferred by this operation.

**Cost to users:** money can disappear or a recipient's balance can look too generous. The code path is confirmed in the deployed function; this review did not establish that a particular person's money has already been lost.

**Evidence:** deployed `public.merge_guest_to_player`; `src/components/AdminPlayerManagement.tsx:777–806`; `src/utils/overallDebt.ts:67–81`.

### 2. Deleting players can erase charges and disconnect archived balances — high priority
Player deletion is still a hard delete. The live signup foreign key cascades that deletion, removing live charges. Archived signups retain the player ID, but the overall calculation can no longer find the player's name/account and falls back to a separate “Unknown Player” entry.

**Cost to users:** a routine cleanup action can remove debt or stop historical debt offsetting the correct credit. No missing player references were found in the current data; this is a confirmed destructive action, not a claim that current history is already damaged.

**Evidence:** `src/components/AdminPlayerManagement.tsx:484–491`; deployed `games_schedule_signups_player_id_fkey`; `src/utils/overallDebt.ts:83–98`.

### 3. Other balance screens still reuse credit against partial debt
Account Settings reads only live fixtures for debt. Player Management reads the selected season's debt. Both subtract that partial debt from the same overall account credit.

**Cost to users:** the same person can see different amounts owed depending on which page they open. For example, £100 credit minus £60 archived and £20 current charges is **£20 overall**, but the current-only screens show **£80**.

**Evidence:** `src/components/StreamlinedProfile.tsx:86–104,156–170,539–542`; `src/components/AdminPlayerManagement.tsx:1264–1280`; `src/components/AdminDebtManagement.tsx:31–40`.

This inconsistency was outside the narrowly approved Debt-tab implementation, but needs addressing for an app-wide financial balance.

### 4. Negative balances lose their minus sign in two views
The Debt detail popup and Account Settings both display the absolute value of Net Balance, relying only on red text to indicate money owed.

**Cost to users:** the summary can say **−£20** while the detail says **£20**, making debt look like positive credit when copied or read without the colour cue.

**Evidence:** `src/components/AdminDebtManagement.tsx:416`; `src/components/AccountDetailsEditor.tsx:247`.

### 5. The summary CSV's Games total counts people, not games
Each player's Games cell contains their number of chargeable signups, but the TOTAL row puts the number of financial entries in that column.

**Cost to users:** exported totals cannot reconcile with the rows above them; two people with ten charged games each export a total of **2**, not **20**. The money columns use the correct corresponding sums.

**Evidence:** `src/components/AdminDebtManagement.tsx:95–107`.

### 6. Equal signup times have inconsistent charging order
The overall calculation breaks timestamp ties by signup ID. The older shared debt helpers sort only by timestamp, leaving ties dependent on the order received.

**Cost to users:** two simultaneous signups at the last payable place can produce different charge assignments between pages. No tied capacity-boundary timestamps were found in current records, so this is a confirmed edge-case inconsistency, not a current mischarge.

**Evidence:** `src/utils/overallDebt.ts:110–114`; `src/utils/debtCalculation.ts:34–45,80–99`.

## Short ordered repair plan
1. **Protect financial history first.** Make merge/conversion preserve identity, all-season charges and signed credit; refuse unsafe conversions/deletions rather than destroying balances. Test account-linked merges, unlinked conversions, archived/orphaned signups, negative credit and failed operations; reconcile totals before and after.
2. **Use one financial calculation across the remaining screens.** Reuse the overall identity/charging rules for account and player/guest balance displays, including deterministic signup ordering. Keep football statistics season-specific. Test the £100 − £60 − £20 example in each consumer, plus tied timestamps, dropouts and waitlist exclusions.
3. **Correct balance presentation and CSV totals.** Preserve the sign of Net Balance and sum chargeable-game counts in the export. Check both exports against the displayed reference data and add a concrete export-total test.
4. **Verify each step before continuing.** Rerun focused tests and check the preview; finally verify signed-in season switching, dated details, exports and a controlled credit save/read-back when an admin testing session is available. Do not test by altering a real player's money.

No rewrite or dependency updates are proposed.

## Verification limits
The project uses an externally managed Supabase account, and the available sign-in tool cannot provide an admin session. Opening `/admin` correctly redirected to `/auth`.

Consequently, **signed-in Debt-tab rendering, its season-switch invariance, actual CSV downloads, credit-save/read-back, and financial-page desktop/mobile layout remain unverified through the UI**. Source checks and passing calculation tests do not substitute for those checks.

## Security scan summary — separate from this financial review
The available results are dated **1 December 2026**. They contain database warnings about broad guest access/insertion and public signup records, plus a note that leaked-password protection is disabled. The dependency scan reported no findings at that time, but it is marked out of date.

There are **no deep-scan results in the returned scan record**. Run a scan from the **Security tab** for a current security review. This review does not establish that the app is secure, and no security or dependency changes were made.