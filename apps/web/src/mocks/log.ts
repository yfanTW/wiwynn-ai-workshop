import type { ActivityAction, ActivityLog, ActivityTargetType, Role } from '@/types';
import { db, now, uuid } from './db';

export interface LogContext {
  userId: string;
  username: string;
  role: Role;
}

export interface LogTarget {
  type: ActivityTargetType;
  id: string;
  label: string;
}

export function recordLog(
  action: ActivityAction,
  ctx: LogContext,
  target?: LogTarget
): ActivityLog {
  const entry: ActivityLog = {
    id: uuid(),
    userId: ctx.userId,
    username: ctx.username,
    role: ctx.role,
    action,
    targetType: target?.type ?? null,
    targetId: target?.id ?? null,
    targetLabel: target?.label ?? null,
    timestamp: now(),
  };
  db.activityLogs.push(entry);
  return entry;
}

export function vehicleLabel(plateNumber: string, model: string) {
  return `${plateNumber} (${model})`;
}

export function employeeLabel(employeeNumber: string, name: string) {
  return `${employeeNumber} ${name}`;
}
