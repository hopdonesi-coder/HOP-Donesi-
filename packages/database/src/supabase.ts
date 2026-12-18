import { createClient } from '@supabase/supabase-js';

export type SupabaseRuntimeConfig = {
  url: string;
  anonKey: string;
};

export function createUserSupabaseClient(config: SupabaseRuntimeConfig, accessToken: string) {
  return createClient(config.url, config.anonKey, {
    global: { headers: { Authorization: 'Bearer ' + accessToken } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function createServiceSupabaseClient(
  config: SupabaseRuntimeConfig & { serviceRoleKey: string },
) {
  return createClient(config.url, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
