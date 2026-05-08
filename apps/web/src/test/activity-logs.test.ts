import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axios from 'axios';
import { api } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import { db } from '@/mocks/db';
import { createToken } from '@/mocks/token';
import type { ActivityLog, Vehicle } from '@/types';

const ADMIN = {
  id: 'u-admin',
  username: 'admin',
  role: 'admin' as const,
  displayName: '系統管理員',
};

const USER = {
  id: 'u-user',
  username: 'user',
  role: 'user' as const,
  displayName: '一般使用者',
};

function loginAs(user: typeof ADMIN | typeof USER) {
  useAuth.getState().setSession(user, createToken(user.id, user.role));
}

beforeEach(() => loginAs(ADMIN));
afterEach(() => useAuth.getState().clearSession());

describe('GET /api/activity-logs', () => {
  it('admin 可取得 seed logs（依 timestamp DESC）', async () => {
    const { data } = await api.get<ActivityLog[]>('/activity-logs');
    expect(data.length).toBeGreaterThanOrEqual(10);
    for (let i = 1; i < data.length; i++) {
      expect(data[i - 1].timestamp >= data[i].timestamp).toBe(true);
    }
  });

  it('user 角色被 403 拒絕', async () => {
    loginAs(USER);
    const err = await api.get('/activity-logs').catch((e) => e);
    expect(axios.isAxiosError(err)).toBe(true);
    expect(err.response?.status).toBe(403);
  });
});

describe('mutation 寫入 activity log', () => {
  it('成功新增車輛 → 對應 vehicle.create log', async () => {
    const before = db.activityLogs.length;
    const { data: created } = await api.post<Vehicle>('/vehicles', {
      plateNumber: 'TEST-9999',
      model: 'Test Sedan',
      type: 'sedan',
      status: 'available',
      purchaseDate: '2025-01-01',
      assignedEmployeeId: null,
    });
    const { data: logs } = await api.get<ActivityLog[]>('/activity-logs');
    expect(logs.length).toBe(before + 1);
    const top = logs[0];
    expect(top.action).toBe('vehicle.create');
    expect(top.targetType).toBe('vehicle');
    expect(top.targetId).toBe(created.id);
    expect(top.targetLabel).toBe('TEST-9999 (Test Sedan)');
    expect(top.role).toBe('admin');
  });

  it('刪除被指派員工 → 恰好 1 筆 employee.delete（unassign 不獨立記）', async () => {
    // e-002 被指派至 v-002
    const before = db.activityLogs.length;
    await api.delete('/employees/e-002');
    const { data: logs } = await api.get<ActivityLog[]>('/activity-logs');
    expect(logs.length).toBe(before + 1);
    const top = logs[0];
    expect(top.action).toBe('employee.delete');
    expect(top.targetLabel).toContain('E002');
    const { data: vehicles } = await api.get<Vehicle[]>('/vehicles');
    const v = vehicles.find((x) => x.id === 'v-002');
    expect(v?.assignedEmployeeId).toBeNull();
  });
});
