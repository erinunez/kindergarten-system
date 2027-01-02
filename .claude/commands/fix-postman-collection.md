---
description: Correct the outdated Postman requests and remove the saved token
---

Update the Postman files in `postman/` so every request matches the Laravel routes in `../kindergarten-app/routes/api.php`. The route file is the source of truth. Do not change backend or Angular code.

## Problem

| Request | In Postman now | Correct |
|---|---|---|
| Add Student | `POST /students/store` | `POST /students` |
| Add Student-1 | `POST /api/students/create` | duplicate of the above |
| Update Student (two) | `PATCH /students/update/{id}` | `PUT /students/{id}` |
| Delete Student | `DELETE /students/{id}` | `DELETE /students/delete/{id}` |
| Details Student (two) | `GET /students/details...` | `GET /students/{id}` |
| Add User | `POST /api/user` with student fields | `POST /user` with `name`, `email`, `role` |
| Update User | `PATCH /students/update/1` | `PUT /users/{id}` with `name`, `email`, `role` |
| New Request (Parent) | empty | `POST /parents/{parentId}/children` with `student_id` |

`postman/collections/Kindergarten-1/.resources/definition.yaml` also contains a saved access token.

## Steps

1. Check the table against the current `routes/api.php`, since routes may have changed.
2. Correct the requests in `postman/collections/Kindergarten-1/` and make the same changes in `postman/specs/Kindergarten/Kindergarten.json`.
3. Show me the duplicate requests you plan to delete and wait for my OK.
4. Replace the saved token with a `{{token}}` variable and add an empty `token` to `postman/environments/kindergarten.environment.yaml`. Never print the token.
5. Remind me to revoke the old token in the backend.
6. Fix example values that are not valid: the date `2021-04-33` and the leading spaces in form fields.

## Done when

The YAML and JSON files parse, every request matches a real route, and no token is left in `postman/`. Do not commit.
