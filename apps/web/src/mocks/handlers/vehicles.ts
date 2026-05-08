import { http, HttpResponse } from 'msw';
import { db, now, uuid } from '../db';
import { authenticate, jitter } from '../auth';
import { recordLog, vehicleLabel } from '../log';
import { vehicleSchema } from '@/schemas';
import type { Vehicle } from '@/types';

const ctxOf = (user: { id: string; username: string; role: 'admin' | 'user' }) => ({
  userId: user.id,
  username: user.username,
  role: user.role,
});

const list = () => db.vehicles;

export const vehicleHandlers = [
  http.get('/api/vehicles', ({ request }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    return HttpResponse.json(list());
  }),

  http.get('/api/vehicles/:id', ({ request, params }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    const v = list().find((x) => x.id === params.id);
    if (!v) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(v);
  }),

  http.post('/api/vehicles', async ({ request }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const body = await request.json();
    const parsed = vehicleSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Validation failed' },
        { status: 400 }
      );
    }
    const data = parsed.data;
    if (
      list().some((x) => x.plateNumber.toLowerCase() === data.plateNumber.toLowerCase())
    ) {
      return HttpResponse.json(
        { message: 'Plate number already exists' },
        { status: 409 }
      );
    }
    const ts = now();
    const created: Vehicle = {
      id: uuid(),
      plateNumber: data.plateNumber.toUpperCase(),
      model: data.model,
      type: data.type,
      status: data.status,
      purchaseDate: data.purchaseDate,
      assignedEmployeeId: data.assignedEmployeeId ?? null,
      createdAt: ts,
      updatedAt: ts,
    };
    db.vehicles.push(created);
    recordLog('vehicle.create', ctxOf(auth.ctx.user), {
      type: 'vehicle',
      id: created.id,
      label: vehicleLabel(created.plateNumber, created.model),
    });
    return HttpResponse.json(created, { status: 201 });
  }),

  http.put('/api/vehicles/:id', async ({ request, params }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const idx = db.vehicles.findIndex((x) => x.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const body = await request.json();
    const parsed = vehicleSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Validation failed' },
        { status: 400 }
      );
    }
    const data = parsed.data;
    if (
      list().some(
        (x) =>
          x.id !== params.id &&
          x.plateNumber.toLowerCase() === data.plateNumber.toLowerCase()
      )
    ) {
      return HttpResponse.json(
        { message: 'Plate number already exists' },
        { status: 409 }
      );
    }
    const updated: Vehicle = {
      ...db.vehicles[idx],
      plateNumber: data.plateNumber.toUpperCase(),
      model: data.model,
      type: data.type,
      status: data.status,
      purchaseDate: data.purchaseDate,
      assignedEmployeeId: data.assignedEmployeeId ?? null,
      updatedAt: now(),
    };
    db.vehicles[idx] = updated;
    recordLog('vehicle.update', ctxOf(auth.ctx.user), {
      type: 'vehicle',
      id: updated.id,
      label: vehicleLabel(updated.plateNumber, updated.model),
    });
    return HttpResponse.json(updated);
  }),

  http.delete('/api/vehicles/:id', async ({ request, params }) => {
    const auth = authenticate(request.headers);
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const idx = db.vehicles.findIndex((x) => x.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const removed = db.vehicles[idx];
    db.vehicles.splice(idx, 1);
    recordLog('vehicle.delete', ctxOf(auth.ctx.user), {
      type: 'vehicle',
      id: removed.id,
      label: vehicleLabel(removed.plateNumber, removed.model),
    });
    return new HttpResponse(null, { status: 204 });
  }),
];
