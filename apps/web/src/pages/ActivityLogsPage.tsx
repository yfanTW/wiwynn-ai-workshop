import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { api, getApiErrorMessage } from '@/lib/api';
import {
  ACTIVITY_ACTION_LABELS,
  ACTIVITY_ACTION_VARIANT,
  ACTIVITY_TARGET_LABELS,
} from '@/lib/labels';
import type { ActivityLog } from '@/types';
import { toast } from 'sonner';

export function ActivityLogsPage() {
  useEffect(() => {
    document.title = '使用者紀錄 | 車輛管理系統';
  }, []);

  const [search, setSearch] = useState('');

  const logsQ = useQuery({
    queryKey: ['activity-logs'],
    queryFn: async () => {
      const { data } = await api.get<ActivityLog[]>('/activity-logs');
      return data;
    },
  });

  useEffect(() => {
    if (logsQ.error) toast.error(getApiErrorMessage(logsQ.error, '無法載入紀錄'));
  }, [logsQ.error]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return logsQ.data ?? [];
    return (logsQ.data ?? []).filter((log) => {
      const actionLabel = ACTIVITY_ACTION_LABELS[log.action];
      return (
        log.username.toLowerCase().includes(s) ||
        actionLabel.toLowerCase().includes(s) ||
        (log.targetLabel?.toLowerCase().includes(s) ?? false)
      );
    });
  }, [search, logsQ.data]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">使用者紀錄</h2>
        <p className="text-sm text-muted-foreground">
          所有使用者於本系統的關鍵操作軌跡
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋使用者、動作或目標…"
              className="pl-9"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-40">時間</TableHead>
                  <TableHead>使用者</TableHead>
                  <TableHead>動作</TableHead>
                  <TableHead>目標</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logsQ.isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 4 }).map((__, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      尚無紀錄
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell
                        title={format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                        className="whitespace-nowrap text-muted-foreground"
                      >
                        {formatDistanceToNow(new Date(log.timestamp), {
                          addSuffix: true,
                          locale: zhTW,
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{log.username}</span>
                          <Badge variant={log.role === 'admin' ? 'default' : 'secondary'}>
                            {log.role === 'admin' ? '管理者' : '一般使用者'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ACTIVITY_ACTION_VARIANT[log.action]}>
                          {ACTIVITY_ACTION_LABELS[log.action]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {log.targetType ? (
                          <div className="flex flex-col">
                            <span className="font-mono text-sm">{log.targetLabel}</span>
                            <span className="text-xs text-muted-foreground">
                              {ACTIVITY_TARGET_LABELS[log.targetType]}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
