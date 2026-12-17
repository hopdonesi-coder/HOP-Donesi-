# Supabase Instructions

These rules apply to the repository's supabase/ directory.

- Treat migrations as the only source of truth for schema changes.
- Use immutable, timestamped migration filenames. Do not edit an already-applied migration; add a corrective migration.
- Every exposed table must have RLS enabled, explicit grants and reviewed policies for each actor class.
- Keep helper functions in a non-exposed schema where appropriate. Use a fixed/empty search_path for SECURITY DEFINER functions and fully qualified object names.
- Keep owner, partner-member, driver and platform-admin access distinct. Never rely on a hidden UI button as access control.
- Use least-privilege grants. Do not grant broad table access merely to make a client query work.
- Keep sensitive delivery addresses private to their customer and restrict partner users to their tenant.
- Do not store real production PII or credentials in seed.sql.
- Run pnpm db:reset after migration changes. Review the migration output and test access policies before pushing remotely.
- Generate TypeScript database types with pnpm db:types; generated files are outputs, not hand-maintained schema definitions.
- Never run db push, destructive SQL, project deletion or production migrations without explicit human approval and a reviewed target project.
