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
import type { Vehicle } from '@/types';
import { toast } from 'sonner';

interface Props {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export function DeleteVehicleDialog({ vehicle, onClose }: Props) {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/vehicles/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('車輛已刪除');
      onClose();
    },
    onError: (err) => toast.error(getApiErrorMessage(err, '刪除失敗')),
  });

  return (
    <AlertDialog open={!!vehicle} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確定要刪除此車輛？</AlertDialogTitle>
          <AlertDialogDescription>
            車牌：<strong>{vehicle?.plateNumber}</strong>（{vehicle?.model}）
            <br />
            此操作無法復原。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>取消</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              if (vehicle) mutation.mutate(vehicle.id);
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
