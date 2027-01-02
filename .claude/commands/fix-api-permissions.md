---
description: Enforce admin, teacher and parent permissions on the Laravel API
---

Add role checks to the Laravel API at `../kindergarten-app`, then adjust this Angular app to match. Read the backend's `CLAUDE.md` first and follow it.

## Problem

- The routes in `routes/api.php` check only that the user is logged in. A parent can fetch every user and student.
- `AuthController::register` is public and accepts `role: admin`, so anyone can make themselves an admin.
- `UserController::store` gives every new user the same hardcoded password, and there is no way to change it.
- `UserController` `store` and `update` accept any text as a role.

## Ask me first

Ask these together, then wait for my answers:

1. May teachers register themselves, or must an admin create them?
2. How should a new user get a password: the admin types one, or the user sets one from an emailed link?

## Required permissions

| Action | Admin | Teacher | Parent |
|---|---|---|---|
| List, add, edit, delete users | Yes | No | No |
| Assign a child to a parent | Yes | No | No |
| List and view students | All | All | Own children only |
| Add, edit, delete students | Yes | Yes | No |
| Log out | Yes | Yes | Yes |

## Steps

1. Enforce the table on the server. Return 403 when the role is not allowed. Filter the student list for parents in the database query.
2. Stop public registration from creating admins. Make sure the first admin can still be created on a new install, and tell me how.
3. Allow only `admin`, `teacher` and `parent` as roles.
4. Replace the hardcoded password with the option I choose.
5. Remove the duplicate unprotected `/students` route group and the duplicate `/logout` route.
6. In this Angular app, update the registration form (`src/app/components/auth`) and the add-user form (`src/app/components/users`) to match. The app already shows a message on 403.
7. Add a backend test for each role on each row of the table, including the refused cases.

## Rules

- Before changing anything, list the roles in use in the development database (read only) and warn me if any account would lose access.
- Do not change existing users or passwords. Do not commit.

## Done when

Backend and Angular tests pass, and a parent's token gets 403 on `GET /api/user`.
