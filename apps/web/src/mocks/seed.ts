import type { ActivityLog, Employee, User, Vehicle } from '@/types';

const ts = '2025-01-01T00:00:00.000Z';

export const seedUsers: User[] = [
  { id: 'u-admin', username: 'admin', role: 'admin', displayName: '系統管理員' },
  { id: 'u-user', username: 'user', role: 'user', displayName: '一般使用者' },
];

export const seedEmployees: Employee[] = [
  {
    id: 'e-001',
    employeeNumber: 'E001',
    name: '王大明',
    department: '營運部',
    title: '車隊經理',
    email: 'daming.wang@example.com',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'e-002',
    employeeNumber: 'E002',
    name: '李曉華',
    department: '營運部',
    title: '司機',
    email: 'xiaohua.li@example.com',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'e-003',
    employeeNumber: 'E003',
    name: '陳志強',
    department: '物流部',
    title: '司機',
    email: 'zhiqiang.chen@example.com',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'e-004',
    employeeNumber: 'E004',
    name: '張美麗',
    department: '行政部',
    title: '行政專員',
    email: 'meili.zhang@example.com',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'e-005',
    employeeNumber: 'E005',
    name: '林文傑',
    department: '物流部',
    title: '資深司機',
    email: 'wenjie.lin@example.com',
    createdAt: ts,
    updatedAt: ts,
  },
];

export const seedVehicles: Vehicle[] = [
  {
    id: 'v-001',
    plateNumber: 'ABC-1234',
    model: 'Toyota Camry',
    type: 'sedan',
    status: 'available',
    purchaseDate: '2022-03-15',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-002',
    plateNumber: 'ABD-5678',
    model: 'Toyota Corolla',
    type: 'sedan',
    status: 'dispatched',
    purchaseDate: '2021-11-02',
    assignedEmployeeId: 'e-002',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-003',
    plateNumber: 'BBE-9012',
    model: 'Honda CR-V',
    type: 'suv',
    status: 'available',
    purchaseDate: '2023-06-20',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-004',
    plateNumber: 'BBF-3456',
    model: 'Mazda CX-5',
    type: 'suv',
    status: 'in_maintenance',
    purchaseDate: '2020-08-10',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-005',
    plateNumber: 'CCG-7890',
    model: 'Hino 300',
    type: 'truck',
    status: 'dispatched',
    purchaseDate: '2019-04-25',
    assignedEmployeeId: 'e-003',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-006',
    plateNumber: 'CCH-1122',
    model: 'Isuzu N-Series',
    type: 'truck',
    status: 'available',
    purchaseDate: '2022-09-30',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-007',
    plateNumber: 'DDI-3344',
    model: 'Toyota Hiace',
    type: 'van',
    status: 'dispatched',
    purchaseDate: '2023-02-14',
    assignedEmployeeId: 'e-005',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-008',
    plateNumber: 'DDJ-5566',
    model: 'Ford Transit',
    type: 'van',
    status: 'available',
    purchaseDate: '2021-07-08',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-009',
    plateNumber: 'EEK-7788',
    model: 'Nissan Sentra',
    type: 'sedan',
    status: 'in_maintenance',
    purchaseDate: '2018-12-12',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'v-010',
    plateNumber: 'EEL-9900',
    model: 'Hyundai Tucson',
    type: 'suv',
    status: 'available',
    purchaseDate: '2024-01-05',
    assignedEmployeeId: null,
    createdAt: ts,
    updatedAt: ts,
  },
];

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

interface SeedLogSpec {
  offsetMs: number;
  user: 'admin' | 'user';
  action: ActivityLog['action'];
  target?: { type: 'vehicle' | 'employee'; id: string; label: string };
}

const SEED_LOG_SPECS: SeedLogSpec[] = [
  // 6 days ago
  { offsetMs: 6 * DAY + 2 * HOUR, user: 'admin', action: 'login' },
  { offsetMs: 6 * DAY + 110 * MIN, user: 'admin', action: 'employee.create',
    target: { type: 'employee', id: 'e-005', label: 'E005 林文傑' } },
  // 5 days ago
  { offsetMs: 5 * DAY + 4 * HOUR, user: 'user', action: 'login' },
  { offsetMs: 5 * DAY + 215 * MIN, user: 'user', action: 'vehicle.create',
    target: { type: 'vehicle', id: 'v-010', label: 'EEL-9900 (Hyundai Tucson)' } },
  // 4 days ago
  { offsetMs: 4 * DAY + 90 * MIN, user: 'admin', action: 'login' },
  { offsetMs: 4 * DAY + 80 * MIN, user: 'admin', action: 'employee.update',
    target: { type: 'employee', id: 'e-002', label: 'E002 李曉華' } },
  // 3 days ago
  { offsetMs: 3 * DAY + 200 * MIN, user: 'user', action: 'vehicle.update',
    target: { type: 'vehicle', id: 'v-002', label: 'ABD-5678 (Toyota Corolla)' } },
  { offsetMs: 3 * DAY + 30 * MIN, user: 'user', action: 'logout' },
  // 2 days ago
  { offsetMs: 2 * DAY + 6 * HOUR, user: 'admin', action: 'login' },
  { offsetMs: 2 * DAY + 350 * MIN, user: 'admin', action: 'vehicle.delete',
    target: { type: 'vehicle', id: 'v-removed-1', label: 'XXX-0001 (廢車)' } },
  { offsetMs: 2 * DAY + 320 * MIN, user: 'admin', action: 'employee.delete',
    target: { type: 'employee', id: 'e-removed-1', label: 'E099 離職員工' } },
  // yesterday
  { offsetMs: 1 * DAY + 9 * HOUR, user: 'admin', action: 'login' },
  { offsetMs: 1 * DAY + 7 * HOUR, user: 'admin', action: 'vehicle.update',
    target: { type: 'vehicle', id: 'v-004', label: 'BBF-3456 (Mazda CX-5)' } },
  { offsetMs: 1 * DAY + 30 * MIN, user: 'admin', action: 'logout' },
  // today (~3h ago)
  { offsetMs: 3 * HOUR + 12 * MIN, user: 'user', action: 'login' },
];

export function buildSeedActivityLogs(): ActivityLog[] {
  const refNow = Date.now();
  const logs = SEED_LOG_SPECS.map((spec, i) => {
    const u = seedUsers.find((x) => x.username === spec.user)!;
    return {
      id: `log-seed-${i.toString().padStart(3, '0')}`,
      userId: u.id,
      username: u.username,
      role: u.role,
      action: spec.action,
      targetType: spec.target?.type ?? null,
      targetId: spec.target?.id ?? null,
      targetLabel: spec.target?.label ?? null,
      timestamp: new Date(refNow - spec.offsetMs).toISOString(),
    } satisfies ActivityLog;
  });
  // 依 timestamp 升冪儲存（最舊在前），列表 API 才能由 handler 統一排序
  return logs.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}
