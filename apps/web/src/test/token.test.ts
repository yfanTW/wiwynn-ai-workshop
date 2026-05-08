import { describe, expect, it } from 'vitest';
import { createToken, isExpired, parseToken } from '@/mocks/token';

describe('mock token', () => {
  it('encodes and decodes payload', () => {
    const t = createToken('u-1', 'admin');
    const payload = parseToken(t);
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe('u-1');
    expect(payload?.role).toBe('admin');
    expect(typeof payload?.exp).toBe('number');
  });

  it('returns null for invalid token', () => {
    expect(parseToken('not-a-token')).toBeNull();
  });

  it('detects expired tokens', () => {
    const t = createToken('u-1', 'user', -1000);
    const payload = parseToken(t)!;
    expect(isExpired(payload)).toBe(true);
  });

  it('detects valid tokens', () => {
    const t = createToken('u-1', 'user');
    const payload = parseToken(t)!;
    expect(isExpired(payload)).toBe(false);
  });
});
