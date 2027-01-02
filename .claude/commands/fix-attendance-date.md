---
description: Fix date pickers that show yesterday in the early morning
---

Fix the default date in the Angular date pickers.

## Problem

These places turn a date into picker text with `toISOString()`, which uses UTC. In Malaysia (UTC+8), the pickers show yesterday between midnight and 8:00 am.

- `src/app/components/attendance-dashboard/attendance-dashboard.component.html`
- `src/app/components/record-attendance/record-attendance.component.ts`
- `src/app/components/create-activity/create-activity.component.ts`

## Steps

1. Add one small shared helper in `src/app/utils/` that formats a `Date` as `YYYY-MM-DD` in local time, and use it in all three places.
2. Check the other direction too: `new Date('YYYY-MM-DD')` is read as UTC, which gives the wrong day in time zones behind UTC. Read picker values as local dates, and handle a cleared picker without an error.
3. Add unit tests for just after midnight, the end of a month and the end of a year.

## Done when

- `grep -rn "toISOString" src/app` finds no picker code.
- `npx ng test --watch=false --browsers=ChromeHeadless` and `npx ng build` pass.

Change nothing else. Do not commit.
