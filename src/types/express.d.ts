import type { AppRole } from '../lib/permissions.js';
import type { SupabaseClaims } from '../lib/jwt.js';

export interface AuthContext {
  userId: string;
  claims: SupabaseClaims;
}

export interface MemberContext {
  id: string;
  status: 'pending' | 'active' | 'suspended';
  roles: AppRole[];
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
      member?: MemberContext;
    }
  }
}

export {};
