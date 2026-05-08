import type { Role } from '@/types';

export interface TokenPayload {
  userId: string;
  role: Role;
  exp: number;
}

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const enc = (s: string) => {
  if (typeof btoa !== 'undefined') return btoa(unescape(encodeURIComponent(s)));
  return Buffer.from(s, 'utf-8').toString('base64');
};
const dec = (s: string) => {
  if (typeof atob !== 'undefined') return decodeURIComponent(escape(atob(s)));
  return Buffer.from(s, 'base64').toString('utf-8');
};

export function createToken(userId: string, role: Role, ttlMs = TOKEN_TTL_MS): string {
  const payload: TokenPayload = {
    userId,
    role,
    exp: Date.now() + ttlMs,
  };
  return enc(JSON.stringify(payload));
}

export function parseToken(token: string): TokenPayload | null {
  try {
    const payload = JSON.parse(dec(token)) as TokenPayload;
    if (typeof payload.exp !== 'number') return null;
    return payload;
  } catch {
    return null;
  }
}

export function isExpired(payload: TokenPayload, atMs = Date.now()): boolean {
  return payload.exp <= atMs;
}

export function readBearer(headers: Headers): string | null {
  const auth = headers.get('Authorization') ?? headers.get('authorization');
  if (!auth) return null;
  const [scheme, token] = auth.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}
