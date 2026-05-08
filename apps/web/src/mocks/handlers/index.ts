import { activityLogHandlers } from './activity-logs';
import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { employeeHandlers } from './employees';
import { resetHandlers } from './_reset';
import { vehicleHandlers } from './vehicles';

export const handlers = [
  ...authHandlers,
  ...vehicleHandlers,
  ...employeeHandlers,
  ...dashboardHandlers,
  ...activityLogHandlers,
  ...resetHandlers,
];
