import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, '請輸入帳號'),
  password: z.string().min(1, '請輸入密碼'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const vehicleStatusSchema = z.enum(['available', 'in_maintenance', 'dispatched']);
export const vehicleTypeSchema = z.enum(['sedan', 'suv', 'truck', 'van']);

export const vehicleSchema = z.object({
  plateNumber: z
    .string()
    .min(1, '車牌號碼必填')
    .max(10, '車牌號碼過長')
    .regex(/^[A-Z0-9-]+$/i, '車牌格式不正確'),
  model: z.string().min(1, '車型必填'),
  type: vehicleTypeSchema,
  status: vehicleStatusSchema,
  purchaseDate: z.string().min(1, '購入日期必填'),
  assignedEmployeeId: z.string().nullable().optional().default(null),
});
export type VehicleInput = z.infer<typeof vehicleSchema>;

export const employeeSchema = z.object({
  employeeNumber: z.string().min(1, '員工編號必填'),
  name: z.string().min(1, '姓名必填'),
  department: z.string().min(1, '部門必填'),
  title: z.string().min(1, '職稱必填'),
  email: z.string().min(1, 'Email 必填').email('Email 格式錯誤'),
});
export type EmployeeInput = z.infer<typeof employeeSchema>;
