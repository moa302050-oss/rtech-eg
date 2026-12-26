# Proposals

The schema is frozen. Anything that needs a new column, a changed state, a new policy or a new table is written here first, as a short proposal, and only becomes a migration when it is approved.

One proposal per heading:

```
## <date> — <what changes>
Why: <the screen or rule that needs it>
Tables: <which tables and columns>
Migration: <the SQL you would run, or "none">
Effect on existing rows: <backfill, default, or none>
```
