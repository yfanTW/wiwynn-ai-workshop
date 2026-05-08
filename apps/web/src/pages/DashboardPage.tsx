import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Car, CheckCircle2, Users, Wrench } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { NumberTicker } from '@/components/ui/number-ticker';
import { api, getApiErrorMessage } from '@/lib/api';
import type { DashboardCharts, DashboardSummary } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const COLORS = ['hsl(142 71% 45%)', 'hsl(38 92% 50%)', 'hsl(199 89% 48%)', 'hsl(280 65% 60%)'];

export function DashboardPage() {
  useEffect(() => {
    document.title = '儀表板 | 車輛管理系統';
  }, []);

  const summaryQ = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const { data } = await api.get<DashboardSummary>('/dashboard/summary');
      return data;
    },
  });

  const chartsQ = useQuery({
    queryKey: ['dashboard', 'charts'],
    queryFn: async () => {
      const { data } = await api.get<DashboardCharts>('/dashboard/charts');
      return data;
    },
  });

  useEffect(() => {
    if (summaryQ.error) toast.error(getApiErrorMessage(summaryQ.error, '無法載入儀表板資料'));
    if (chartsQ.error) toast.error(getApiErrorMessage(chartsQ.error, '無法載入圖表資料'));
  }, [summaryQ.error, chartsQ.error]);

  const cards = [
    {
      key: 'totalVehicles' as const,
      title: '車輛總數',
      icon: Car,
      tone: 'text-primary bg-primary/10',
    },
    {
      key: 'available' as const,
      title: '可用車輛',
      icon: CheckCircle2,
      tone: 'text-success bg-success/10',
    },
    {
      key: 'inMaintenance' as const,
      title: '維修中',
      icon: Wrench,
      tone: 'text-warning bg-warning/10',
    },
    {
      key: 'totalEmployees' as const,
      title: '員工總數',
      icon: Users,
      tone: 'text-info bg-info/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">儀表板</h2>
        <p className="text-sm text-muted-foreground">即時掌握車輛與人員概況</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.key} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.title}
              </CardTitle>
              <span className={cn('flex h-9 w-9 items-center justify-center rounded-md', c.tone)}>
                <c.icon className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {summaryQ.isLoading ? (
                <Skeleton className="h-9 w-24" />
              ) : summaryQ.data ? (
                <div className="text-3xl font-bold">
                  <NumberTicker value={summaryQ.data[c.key]} />
                </div>
              ) : (
                <div className="text-sm text-destructive">— 無法載入 —</div>
              )}
              <p className="mt-1 text-xs text-muted-foreground">即時資料</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">車輛狀態分佈</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {chartsQ.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : chartsQ.data && chartsQ.data.byStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartsQ.data.byStatus}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {chartsQ.data.byStatus.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">車輛類型統計</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {chartsQ.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : chartsQ.data && chartsQ.data.byType.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsQ.data.byType}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(222.2 47.4% 11.2%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      目前沒有資料
    </div>
  );
}
