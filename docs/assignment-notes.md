# Pain Points, Learnings, and Best Practices

## Pain points

- National identifiers need strict validation, but real-world inputs often contain spaces or separators, so the API normalizes values before validation.
- Update endpoints are harder than create endpoints because partial input must still remain coherent, especially with unique constraints.
- Soft delete changes the entire query model because every read path must consistently exclude deleted rows.

## Learnings

- Keeping a small service layer makes HTTP handlers thin and testable.
- Prisma is a good fit for clear schemas and predictable data access in MySQL.
- Validation is best handled before persistence, not after the database rejects bad input.

## Best practices applied

- Strict DTO validation using Zod.
- Soft delete with `deletedAt` instead of hard deletion.
- Unique constraints at the database layer for email, Aadhaar, and PAN.
- Pagination metadata returned alongside data for predictable UI state.
- Dependency injection in the service layer so unit tests do not depend on a live database.
- Separate API and UI layers with explicit contracts.