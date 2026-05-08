import { describe, expect, it } from 'vitest';
import { employeeSchema, vehicleSchema } from '@/schemas';

describe('vehicleSchema', () => {
  it('accepts valid vehicle input', () => {
    const result = vehicleSchema.safeParse({
      plateNumber: 'ABC-1234',
      model: 'Toyota Camry',
      type: 'sedan',
      status: 'available',
      purchaseDate: '2024-01-01',
      assignedEmployeeId: null,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid plate number', () => {
    const result = vehicleSchema.safeParse({
      plateNumber: '車牌@@@',
      model: 'X',
      type: 'sedan',
      status: 'available',
      purchaseDate: '2024-01-01',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid type', () => {
    const result = vehicleSchema.safeParse({
      plateNumber: 'AAA-1',
      model: 'X',
      type: 'jet' as unknown as 'sedan',
      status: 'available',
      purchaseDate: '2024-01-01',
    });
    expect(result.success).toBe(false);
  });
});

describe('employeeSchema', () => {
  it('accepts valid employee input', () => {
    const r = employeeSchema.safeParse({
      employeeNumber: 'E001',
      name: 'Tom',
      department: 'Ops',
      title: 'Driver',
      email: 'tom@example.com',
    });
    expect(r.success).toBe(true);
  });

  it('rejects bad email', () => {
    const r = employeeSchema.safeParse({
      employeeNumber: 'E001',
      name: 'Tom',
      department: 'Ops',
      title: 'Driver',
      email: 'not-an-email',
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const emailIssue = r.error.issues.find((i) => i.path[0] === 'email');
      expect(emailIssue).toBeTruthy();
    }
  });

  it('rejects empty name', () => {
    const r = employeeSchema.safeParse({
      employeeNumber: 'E001',
      name: '',
      department: 'Ops',
      title: 'Driver',
      email: 'tom@example.com',
    });
    expect(r.success).toBe(false);
  });
});
