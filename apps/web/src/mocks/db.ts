import type { ActivityLog, Employee, User, Vehicle } from '@/types';
import {
  buildSeedActivityLogs,
  seedEmployees,
  seedUsers,
  seedVehicles,
} from './seed';

interface Db {
  users: User[];
  passwords: Record<string, string>;
  vehicles: Vehicle[];
  employees: Employee[];
  activityLogs: ActivityLog[];
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

export const db: Db = {
  users: clone(seedUsers),
  passwords: { admin: 'admin123', user: 'user123' },
  vehicles: clone(seedVehicles),
  employees: clone(seedEmployees),
  activityLogs: buildSeedActivityLogs(),
};

export function resetDb() {
  db.users = clone(seedUsers);
  db.vehicles = clone(seedVehicles);
  db.employees = clone(seedEmployees);
  db.activityLogs = buildSeedActivityLogs();
}

export function uuid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function now() {
  return new Date().toISOString();
}
