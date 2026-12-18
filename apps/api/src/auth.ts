import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { USER_ROLES, type UserRole } from '@hop/domain';

export type AuthContext = {
  userId: string;
  role: UserRole;
  accessToken: string;
  supabase: SupabaseClient;
};

declare module 'fastify' {
  interface FastifyRequest {
    authContext: AuthContext | null;
  }
}

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value);
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const authorization = request.headers.authorization;
  const token = /^Bearer\s+(.+)$/i.exec(authorization ?? '')?.[1]?.trim();

  if (!token) {
    return reply.code(401).send({ error: 'authentication_required' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    request.log.error('Supabase API authentication is not configured.');
    return reply.code(503).send({ error: 'authentication_unavailable' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: { Authorization: 'Bearer ' + token },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data: authData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return reply.code(401).send({ error: 'invalid_session' });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (profileError) {
      request.log.error({ code: profileError.code }, 'Unable to load authenticated profile.');
      return reply.code(503).send({ error: 'identity_lookup_unavailable' });
    }

    if (!profile || !isUserRole(profile.role)) {
      return reply.code(403).send({ error: 'account_profile_unavailable' });
    }

    request.authContext = {
      userId: authData.user.id,
      role: profile.role,
      accessToken: token,
      supabase,
    };
  } catch (error) {
    request.log.error({ err: error }, 'Authentication provider request failed.');
    return reply.code(503).send({ error: 'authentication_unavailable' });
  }
}
