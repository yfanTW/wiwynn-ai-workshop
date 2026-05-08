import { http, HttpResponse } from 'msw';
import { db } from '../db';
import { authenticate } from '../auth';
import type { ChartDatum, DashboardSummary, VehicleStatus, VehicleType } from '@/types';

const STATUS_LABELS: Record<VehicleStatus, string> = {
  available: '可用',
  in_maintenance: '維修中',
  dispatched: '已派遣',
};

const TYPE_LABELS: Record<VehicleType, string> = {
  sedan: '轎車',
  suv: '休旅車',
  truck: '貨車',
  van: '廂型車',
};

export const dashboardHandlers = [
  http.get('/api/dashboard/summary', ({ request }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    const summary: DashboardSummary = {
      totalVehicles: db.vehicles.length,
      available: db.vehicles.filter((v) => v.status === 'available').length,
      inMaintenance: db.vehicles.filter((v) => v.status === 'in_maintenance').length,
      totalEmployees: db.employees.length,
    };
    return HttpResponse.json(summary);
  }),

  http.get('/api/dashboard/charts', ({ request }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    const byStatus: ChartDatum[] = (Object.keys(STATUS_LABELS) as VehicleStatus[])
      .map((status) => ({
        label: STATUS_LABELS[status],
        value: db.vehicles.filter((v) => v.status === status).length,
      }))
      .filter((d) => d.value > 0);

    const byType: ChartDatum[] = (Object.keys(TYPE_LABELS) as VehicleType[])
      .map((type) => ({
        label: TYPE_LABELS[type],
        value: db.vehicles.filter((v) => v.type === type).length,
      }))
      .filter((d) => d.value > 0);

    return HttpResponse.json({ byStatus, byType });
  }),
];
