import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

import { env } from '../config/env.js';

export interface SupabaseClaims extends JWTPayload {
  sub: string;
  email?: string;
  role?: string;
  app_role?: string;
  app_status?: string;
}

const JWKS = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));

/**
 * Verifies a Supabase-issued access token against the project's JWKS,
 * checking signature, expiry, issuer and audience.
 */
export async function verifySupabaseJwt(token: string): Promise<SupabaseClaims> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `${env.SUPABASE_URL}/auth/v1`,
    audience: 'authenticated',
  });

  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('JWT payload missing sub claim');
  }

  return payload as SupabaseClaims;
}
