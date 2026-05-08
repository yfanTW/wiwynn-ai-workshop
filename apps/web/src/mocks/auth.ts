import { db } from './db';
import { isExpired, parseToken, readBearer, type TokenPayload } from './token';
import type { Role, User } from '@/types';

export interface AuthContext {
  payload: TokenPayload;
  user: User;
}

export type AuthCheck =
  | { ok: true; ctx: AuthContext }
  | { ok: false; status: 401 | 403; message: string };

export function authenticate(headers: Headers, requiredRole?: Role): AuthCheck {
  const token = readBearer(headers);
  if (!token) return { ok: false, status: 401, message: 'Unauthorized' };

  const payload = parseToken(token);
  if (!payload) return { ok: false, status: 401, message: 'Invalid token' };
  if (isExpired(payload)) return { ok: false, status: 401, message: 'Token expired' };

  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return { ok: false, status: 401, message: 'User not found' };

  if (requiredRole && user.role !== requiredRole) {
    return { ok: false, status: 403, message: 'Forbidden' };
  }
  return { ok: true, ctx: { payload, user } };
}

export async function jitter(min = 200, max = 600) {
  const ms = min + Math.random() * (max - min);
  await new Promise((r) => setTimeout(r, ms));
}
