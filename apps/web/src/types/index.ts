export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  role: Role;
  displayName: string;
}

export type VehicleStatus = 'available' | 'in_maintenance' | 'dispatched';
export type VehicleType = 'sedan' | 'suv' | 'truck' | 'van';

export interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  type: VehicleType;
  status: VehicleStatus;
  purchaseDate: string;
  assignedEmployeeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  employeeNumber: string;
  name: string;
  department: string;
  title: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalVehicles: number;
  available: number;
  inMaintenance: number;
  totalEmployees: number;
}

export interface ChartDatum {
  label: string;
  value: number;
}

export interface DashboardCharts {
  byStatus: ChartDatum[];
  byType: ChartDatum[];
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
}

export type ActivityAction =
  | 'login'
  | 'logout'
  | 'vehicle.create'
  | 'vehicle.update'
  | 'vehicle.delete'
  | 'employee.create'
  | 'employee.update'
  | 'employee.delete';

export type ActivityTargetType = 'vehicle' | 'employee';

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  role: Role;
  action: ActivityAction;
  targetType: ActivityTargetType | null;
  targetId: string | null;
  targetLabel: string | null;
  timestamp: string;
}
