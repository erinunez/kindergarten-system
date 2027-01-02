---
description: Build the missing backend API for one feature and connect its Angular pages
argument-hint: attendance | registrations | contact
---

Feature to build: **$ARGUMENTS**

If that is blank or not one of the three below, ask me which one. Build only that feature.

The backend is Laravel, at `../kindergarten-app`. Read its `CLAUDE.md` first and follow it.

## Problem

These features look finished, but nothing is saved. Data is lost when the page reloads.

| Feature | Angular code today | Who should have access |
|---|---|---|
| `attendance` | `services/attendance.service.ts`, attendance-dashboard, record-attendance | Teachers and admins record; parents see their own children |
| `registrations` | `services/registration.service.ts`, parent-registration, view-registrations | Anyone submits; only admins read, approve or reject |
| `contact` | contacts (the form has no code behind it) | Anyone submits; only admins read |

## Steps

1. Read the Angular code for the feature and list the fields and actions it already uses.
2. Show me a short plan with the tables, routes, validation and permissions. **Wait for my OK before writing code.**
3. Backend: add the migration, model, factory, controller, routes and tests. Enforce permissions on the server, because hiding a page in Angular does not protect its data.
4. Angular: keep the current page design. Replace the in-memory data with `HttpClient` calls using `environment.apiUrl`, following `student.service.ts` and `students.component.ts`. Include loading, empty and error states.
5. Remove the sample data for this feature and update the Notes section of `README.md`.

## Extra care

- **registrations** holds children's medical information. Never return it from a public route or write it to logs. Limit how often the public form can be submitted.
- **contact** also needs a submission limit.
- **attendance** allows one record per student per day; saving again updates it.

## Rules

- Run migrations on the test database only. Ask me before migrating the development database.
- Do not commit.

## Done when

Backend and Angular tests pass, and saved data is still there after a page reload.
