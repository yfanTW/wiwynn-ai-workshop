import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { api, getApiErrorMessage } from '@/lib/api';
import { vehicleSchema, type VehicleInput } from '@/schemas';
import type { Employee, Vehicle } from '@/types';
import { VEHICLE_STATUS_LABELS, VEHICLE_TYPE_LABELS } from '@/lib/labels';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Vehicle | null;
  canLoadEmployees: boolean;
}

const UNASSIGNED = '__unassigned__';

const empty: VehicleInput = {
  plateNumber: '',
  model: '',
  type: 'sedan',
  status: 'available',
  purchaseDate: '',
  assignedEmployeeId: null,
};

export function VehicleFormDialog({ open, onOpenChange, vehicle, canLoadEmployees }: Props) {
  const isEdit = !!vehicle;
  const qc = useQueryClient();

  const employeesQ = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data } = await api.get<Employee[]>('/employees');
      return data;
    },
    enabled: open && canLoadEmployees,
  });

  const form = useForm<VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (open) {
      form.reset(
        vehicle
          ? {
              plateNumber: vehicle.plateNumber,
              model: vehicle.model,
              type: vehicle.type,
              status: vehicle.status,
              purchaseDate: vehicle.purchaseDate,
              assignedEmployeeId: vehicle.assignedEmployeeId,
            }
          : empty
      );
    }
  }, [open, vehicle, form]);

  const mutation = useMutation({
    mutationFn: async (input: VehicleInput) => {
      if (isEdit) {
        const { data } = await api.put<Vehicle>(`/vehicles/${vehicle!.id}`, input);
        return data;
      }
      const { data } = await api.post<Vehicle>('/vehicles', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(isEdit ? '車輛更新成功' : '車輛新增成功');
      onOpenChange(false);
    },
    onError: (err) => {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        form.setError('plateNumber', {
          type: 'server',
          message: '此車牌號碼已存在',
        });
        return;
      }
      toast.error(getApiErrorMessage(err, isEdit ? '更新失敗' : '新增失敗'));
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? '編輯車輛' : '新增車輛'}</DialogTitle>
          <DialogDescription>
            {isEdit ? '修改車輛資訊並儲存。' : '填寫車輛基本資訊。'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="space-y-2">
            <Label>車牌號碼</Label>
            <Input
              placeholder="ABC-1234"
              {...form.register('plateNumber')}
            />
            {form.formState.errors.plateNumber && (
              <p className="text-xs text-destructive">
                {form.formState.errors.plateNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>車型</Label>
            <Input placeholder="Toyota Camry" {...form.register('model')} />
            {form.formState.errors.model && (
              <p className="text-xs text-destructive">{form.formState.errors.model.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>類型</Label>
              <Select
                value={form.watch('type')}
                onValueChange={(v) => form.setValue('type', v as VehicleInput['type'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(VEHICLE_TYPE_LABELS).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>狀態</Label>
              <Select
                value={form.watch('status')}
                onValueChange={(v) => form.setValue('status', v as VehicleInput['status'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(VEHICLE_STATUS_LABELS).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>購入日期</Label>
            <Input type="date" {...form.register('purchaseDate')} />
            {form.formState.errors.purchaseDate && (
              <p className="text-xs text-destructive">
                {form.formState.errors.purchaseDate.message}
              </p>
            )}
          </div>

          {canLoadEmployees && (
            <div className="space-y-2">
              <Label>指派員工</Label>
              <Select
                value={form.watch('assignedEmployeeId') ?? UNASSIGNED}
                onValueChange={(v) =>
                  form.setValue('assignedEmployeeId', v === UNASSIGNED ? null : v)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="未指派" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNASSIGNED}>未指派</SelectItem>
                  {employeesQ.data?.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.employeeNumber} · {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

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
