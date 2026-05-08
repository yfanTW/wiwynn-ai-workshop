import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { api, getApiErrorMessage } from '@/lib/api';
import type { Employee, Vehicle } from '@/types';
import { toast } from 'sonner';

interface Props {
  employee: Employee | null;
  onClose: () => void;
}

export function DeleteEmployeeDialog({ employee, onClose }: Props) {
  const qc = useQueryClient();

  const vehicles = qc.getQueryData<Vehicle[]>(['vehicles']) ?? [];
  const assignedCount = employee
    ? vehicles.filter((v) => v.assignedEmployeeId === employee.id).length
    : 0;

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/employees/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['vehicles'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('員工已刪除');
      onClose();
    },
    onError: (err) => toast.error(getApiErrorMessage(err, '刪除失敗')),
  });

  return (
    <AlertDialog open={!!employee} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確定要刪除此員工？</AlertDialogTitle>
          <AlertDialogDescription>
            員工：<strong>{employee?.name}</strong>（{employee?.employeeNumber}）
            <br />
            {assignedCount > 0 ? (
              <span className="text-warning-foreground">
                ⚠️ 此員工目前被指派至 <strong>{assignedCount}</strong> 輛車，
                刪除後這些車輛將變為未指派狀態。
              </span>
            ) : (
              <span>此操作無法復原。</span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>取消</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              if (employee) mutation.mutate(employee.id);
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={mutation.isPending}
          >
            確認刪除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
