import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getApiErrorMessage } from '@/lib/api';
import { employeeSchema, type EmployeeInput } from '@/schemas';
import type { Employee } from '@/types';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}

const empty: EmployeeInput = {
  employeeNumber: '',
  name: '',
  department: '',
  title: '',
  email: '',
};

export function EmployeeFormDialog({ open, onOpenChange, employee }: Props) {
  const isEdit = !!employee;
  const qc = useQueryClient();

  const form = useForm<EmployeeInput>({
    resolver: zodResolver(employeeSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (open) {
      form.reset(
        employee
          ? {
              employeeNumber: employee.employeeNumber,
              name: employee.name,
              department: employee.department,
              title: employee.title,
              email: employee.email,
            }
          : empty
      );
    }
  }, [open, employee, form]);

  const mutation = useMutation({
    mutationFn: async (input: EmployeeInput) => {
      if (isEdit) {
        const { data } = await api.put<Employee>(`/employees/${employee!.id}`, input);
        return data;
      }
      const { data } = await api.post<Employee>('/employees', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(isEdit ? '員工更新成功' : '員工新增成功');
      onOpenChange(false);
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 409) {
          form.setError('employeeNumber', {
            type: 'server',
            message: '此員工編號已存在',
          });
          return;
        }
        if (err.response?.status === 400) {
          const msg = (err.response?.data as { message?: string })?.message ?? '';
          if (msg.toLowerCase().includes('email')) {
            form.setError('email', { type: 'server', message: 'Email 格式錯誤' });
            return;
          }
        }
      }
      toast.error(getApiErrorMessage(err, isEdit ? '更新失敗' : '新增失敗'));
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? '編輯員工' : '新增員工'}</DialogTitle>
          <DialogDescription>
            {isEdit ? '修改員工資訊並儲存。' : '填寫員工基本資訊。'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>員工編號</Label>
              <Input placeholder="E001" {...form.register('employeeNumber')} />
              {form.formState.errors.employeeNumber && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.employeeNumber.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>姓名</Label>
              <Input placeholder="王小明" {...form.register('name')} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>部門</Label>
              <Input placeholder="營運部" {...form.register('department')} />
              {form.formState.errors.department && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.department.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>職稱</Label>
              <Input placeholder="司機" {...form.register('title')} />
              {form.formState.errors.title && (
                <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="user@example.com"
              {...form.register('email')}
            />
            {form.formState.errors.email && (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              取消
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? '儲存' : '新增'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
