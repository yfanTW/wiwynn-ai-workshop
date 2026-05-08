import { http, HttpResponse } from 'msw';
import { db, now, uuid } from '../db';
import { authenticate, jitter } from '../auth';
import { employeeLabel, recordLog } from '../log';
import { employeeSchema } from '@/schemas';
import type { Employee } from '@/types';

const ctxOf = (user: { id: string; username: string; role: 'admin' | 'user' }) => ({
  userId: user.id,
  username: user.username,
  role: user.role,
});

export const employeeHandlers = [
  http.get('/api/employees', ({ request }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    return HttpResponse.json(db.employees);
  }),

  http.get('/api/employees/:id', ({ request, params }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    const e = db.employees.find((x) => x.id === params.id);
    if (!e) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(e);
  }),

  http.post('/api/employees', async ({ request }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const body = await request.json();
    const parsed = employeeSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const isEmail = issue?.path?.[0] === 'email';
      return HttpResponse.json(
        { message: isEmail ? 'Invalid email format' : (issue?.message ?? 'Validation failed') },
        { status: 400 }
      );
    }
    const data = parsed.data;
    if (db.employees.some((x) => x.employeeNumber === data.employeeNumber)) {
      return HttpResponse.json(
        { message: 'Employee number already exists' },
        { status: 409 }
      );
    }
    const ts = now();
    const created: Employee = {
      id: uuid(),
      employeeNumber: data.employeeNumber,
      name: data.name,
      department: data.department,
      title: data.title,
      email: data.email,
      createdAt: ts,
      updatedAt: ts,
    };
    db.employees.push(created);
    recordLog('employee.create', ctxOf(auth.ctx.user), {
      type: 'employee',
      id: created.id,
      label: employeeLabel(created.employeeNumber, created.name),
    });
    return HttpResponse.json(created, { status: 201 });
  }),

  http.put('/api/employees/:id', async ({ request, params }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const idx = db.employees.findIndex((x) => x.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });

    const body = await request.json();
    const parsed = employeeSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const isEmail = issue?.path?.[0] === 'email';
      return HttpResponse.json(
        { message: isEmail ? 'Invalid email format' : (issue?.message ?? 'Validation failed') },
        { status: 400 }
      );
    }
    const data = parsed.data;
    if (
      db.employees.some(
        (x) => x.id !== params.id && x.employeeNumber === data.employeeNumber
      )
    ) {
      return HttpResponse.json(
        { message: 'Employee number already exists' },
        { status: 409 }
      );
    }
    const updated: Employee = {
      ...db.employees[idx],
      ...data,
      updatedAt: now(),
    };
    db.employees[idx] = updated;
    recordLog('employee.update', ctxOf(auth.ctx.user), {
      type: 'employee',
      id: updated.id,
      label: employeeLabel(updated.employeeNumber, updated.name),
    });
    return HttpResponse.json(updated);
  }),

  http.delete('/api/employees/:id', async ({ request, params }) => {
    const auth = authenticate(request.headers, 'admin');
    if (!auth.ok) {
      return HttpResponse.json({ message: auth.message }, { status: auth.status });
    }
    await jitter();
    const idx = db.employees.findIndex((x) => x.id === params.id);
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const removed = db.employees[idx];
    db.employees.splice(idx, 1);
    db.vehicles = db.vehicles.map((v) =>
      v.assignedEmployeeId === removed.id
        ? { ...v, assignedEmployeeId: null, updatedAt: now() }
        : v
    );
    recordLog('employee.delete', ctxOf(auth.ctx.user), {
      type: 'employee',
      id: removed.id,
      label: employeeLabel(removed.employeeNumber, removed.name),
    });
    return new HttpResponse(null, { status: 204 });
  }),
];
