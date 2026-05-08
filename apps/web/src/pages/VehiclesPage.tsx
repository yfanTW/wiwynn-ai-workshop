import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Edit2, MoreHorizontal, Plus, Search, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import {
  VEHICLE_STATUS_LABELS,
  VEHICLE_STATUS_VARIANT,
  VEHICLE_TYPE_LABELS,
} from '@/lib/labels';
import type { Employee, Vehicle } from '@/types';
import { useAuth } from '@/stores/auth';
import { VehicleFormDialog } from '@/components/vehicles/VehicleFormDialog';
import { DeleteVehicleDialog } from '@/components/vehicles/DeleteVehicleDialog';

export function VehiclesPage() {
  const role = useAuth((s) => s.user?.role);
  const isAdmin = role === 'admin';

  useEffect(() => {
    document.title = '車輛管理 | 車輛管理系統';
  }, []);

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);

  const vehiclesQ = useQuery({
    queryKey: ['vehicles'],
    queryFn: async () => {
      const { data } = await api.get<Vehicle[]>('/vehicles');
      return data;
    },
  });

  // employee map for assigned name resolution (only fetch if admin to avoid 403)
  const employeesQ = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data } = await api.get<Employee[]>('/employees');
      return data;
    },
    enabled: isAdmin,
  });

  const employeeMap = useMemo(() => {
    const m = new Map<string, Employee>();
    employeesQ.data?.forEach((e) => m.set(e.id, e));
    return m;
  }, [employeesQ.data]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return vehiclesQ.data ?? [];
    return (vehiclesQ.data ?? []).filter(
      (v) =>
        v.plateNumber.toLowerCase().includes(s) ||
        v.model.toLowerCase().includes(s)
    );
  }, [search, vehiclesQ.data]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">車輛管理</h2>
          <p className="text-sm text-muted-foreground">檢視、新增、編輯、刪除車輛資料</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="mr-2 h-4 w-4" /> 新增車輛
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋車牌或車型…"
              className="pl-9"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>車牌</TableHead>
                  <TableHead>車型</TableHead>
                  <TableHead>類型</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead>購入日期</TableHead>
                  <TableHead>指派員工</TableHead>
                  <TableHead className="w-16 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehiclesQ.isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      沒有符合條件的車輛
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-mono font-medium">{v.plateNumber}</TableCell>
                      <TableCell>{v.model}</TableCell>
                      <TableCell>{VEHICLE_TYPE_LABELS[v.type]}</TableCell>
                      <TableCell>
                        <Badge variant={VEHICLE_STATUS_VARIANT[v.status]}>
                          {VEHICLE_STATUS_LABELS[v.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>{format(new Date(v.purchaseDate), 'yyyy/MM/dd')}</TableCell>
                      <TableCell>
                        {v.assignedEmployeeId
                          ? (employeeMap.get(v.assignedEmployeeId)?.name ??
                            (isAdmin ? '—' : '已指派'))
                          : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditing(v)}>
                              <Edit2 className="mr-2 h-4 w-4" /> 編輯
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleting(v)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> 刪除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <VehicleFormDialog
        open={creating || !!editing}
        onOpenChange={(o) => {
          if (!o) {
            setCreating(false);
            setEditing(null);
          }
        }}
        vehicle={editing}
        canLoadEmployees={isAdmin}
      />
      <DeleteVehicleDialog vehicle={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}
