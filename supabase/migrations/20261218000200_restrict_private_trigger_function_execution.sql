-- Internal trigger/helper functions should not be directly executable by API roles.
-- The partner-membership predicate remains explicitly executable because RLS
-- policies call it for their access checks.

revoke all on function private.set_updated_at() from public, anon, authenticated;
revoke all on function private.handle_new_auth_user() from public, anon, authenticated;
