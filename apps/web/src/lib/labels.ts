import type { ActivityAction, ActivityTargetType, VehicleStatus, VehicleType } from '@/types';

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  available: '可用',
  in_maintenance: '維修中',
  dispatched: '已派遣',
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  sedan: '轎車',
  suv: '休旅車',
  truck: '貨車',
  van: '廂型車',
};

export const VEHICLE_STATUS_VARIANT: Record<
  VehicleStatus,
  'success' | 'warning' | 'info'
> = {
  available: 'success',
  in_maintenance: 'warning',
  dispatched: 'info',
};

export const ACTIVITY_ACTION_LABELS: Record<ActivityAction, string> = {
  login: '登入',
  logout: '登出',
  'vehicle.create': '新增車輛',
  'vehicle.update': '編輯車輛',
  'vehicle.delete': '刪除車輛',
  'employee.create': '新增員工',
  'employee.update': '編輯員工',
  'employee.delete': '刪除員工',
};

export const ACTIVITY_ACTION_VARIANT: Record<
  ActivityAction,
  'default' | 'secondary' | 'destructive' | 'success' | 'info'
> = {
  login: 'success',
  logout: 'secondary',
  'vehicle.create': 'info',
  'vehicle.update': 'default',
  'vehicle.delete': 'destructive',
  'employee.create': 'info',
  'employee.update': 'default',
  'employee.delete': 'destructive',
};

export const ACTIVITY_TARGET_LABELS: Record<ActivityTargetType, string> = {
  vehicle: '車輛',
  employee: '員工',
};
