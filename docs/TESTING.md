# IDPPAG Academy — Testing Strategy

> Status: Draft. No test runner or test files exist yet. This defines the intended approach and will be filled in with exact commands once the stack is selected.

## Test levels

For every feature, test:
1. Normal success path
2. Invalid input
3. Network/backend failure
4. Unauthenticated access
5. Authenticated but unauthorised access
6. Duplicate request / retry
7. Empty and boundary states
8. Mobile layout where relevant

## Intended test types

- Unit tests for pure functions and validation logic.
- Component tests for UI states (loading, empty, error, success).
- Integration tests for database/RLS rules and server-side business rules.
- End-to-end tests for critical academic gates (enrol → learn → assess → grade → certificate).

## Database / RLS testing

Test as anonymous, student, instructor, assessor, finance officer, registrar, and super administrator where relevant:
- Students cannot read another student's submissions, grades, payment records, or private profile data.
- Instructors and assessors see only assigned scopes.
- Finance permissions do not automatically grant academic access.
- Privileged operations reject unauthorised callers.

## Payments

Never use production payment credentials for tests. Use Flutterwave sandbox/test mode.

## Commands

To be defined once the package manager and test framework are selected (Phase 1).
