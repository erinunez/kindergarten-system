---
description: Update the outdated Laravel tests to match the current API routes
---

Fix the failing tests in the Laravel backend at `../kindergarten-app`. Read its `CLAUDE.md` first and follow it.

## Problem

15 of the 23 tests fail because they were written for older routes, not because the API is broken.

- `tests/Feature/Http/Controllers/Api/StudentControllerTest.php` calls routes that no longer exist, without logging in, and expects older responses.
- `tests/Feature/ExampleTest.php` requests `/`, but `routes/web.php` has no `/` route.

| Old call in the tests | Current route |
|---|---|
| `POST /api/students/create`, `POST /api/students/store` | `POST /api/students` |
| `GET /api/students/details?id={id}`, `GET /api/students/details/{id}` | `GET /api/students/{id}` |
| `PATCH /api/students/update/{id}` | `PUT /api/students/{id}` |
| `DELETE /api/students/delete/{id}` | same, but returns 200 with a message instead of 204 |

## Steps

1. Run the tests and record which fail: `vendor/bin/sail artisan test --compact`. Confirm they use the `testing` database, never the development one.
2. Update each test to the current route, log in with `$this->actingAs($user, 'sanctum')`, and expect the current response. Student responses now include `parent_id` and `parent`; updates are wrapped in `message` and `data`.
3. Remove a test only if the behaviour it covers is gone, such as the 422 check on `/students/details`. List every test you remove and why.
4. Add tests for: deleting a student removes only that student and its `parent_student` row, an unknown ID returns 404, and a request without a token returns 401.
5. Point `ExampleTest` at a route that exists, such as `/up`.

## Rules

- Do not change controllers, routes or migrations to make a test pass. If a test shows a real bug, stop and report it.
- Keep the uncommitted changes already in the backend. Do not commit.

## Done when

The full test suite passes. Report the before and after counts.
