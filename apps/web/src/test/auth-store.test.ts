import { describe, expect, it, beforeEach } from 'vitest';
import { useAuth } from '@/stores/auth';
import type { User } from '@/types';

const fakeUser: User = {
  id: 'u-test',
  username: 'tester',
  role: 'admin',
  displayName: 'Tester',
};

describe('useAuth store', () => {
  beforeEach(() => {
    useAuth.setState({ user: null, token: null });
    localStorage.clear();
  });

  it('persists session on setSession', () => {
    useAuth.getState().setSession(fakeUser, 'tk-1');
    expect(useAuth.getState().user).toEqual(fakeUser);
    expect(useAuth.getState().token).toBe('tk-1');
    const persisted = JSON.parse(localStorage.getItem('vms-auth') ?? '{}');
    expect(persisted.state.token).toBe('tk-1');
  });

  it('clears session on logout', () => {
    useAuth.getState().setSession(fakeUser, 'tk-1');
    useAuth.getState().clearSession();
    expect(useAuth.getState().user).toBeNull();
    expect(useAuth.getState().token).toBeNull();
  });
});
