import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Truck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import { loginSchema, type LoginInput } from '@/schemas';
import type { LoginResponse } from '@/types';
import { toast } from 'sonner';

export function LoginPage() {
  const { user, setSession } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: async (input: LoginInput) => {
      const { data } = await api.post<LoginResponse>('/auth/login', input);
      return data;
    },
    onSuccess: (data) => {
      setSession(data.user, data.token);
      toast.success(`歡迎回來，${data.user.displayName}`);
      const redirect = params.get('redirect');
      navigate(redirect ? decodeURIComponent(redirect) : '/dashboard', { replace: true });
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, '登入失敗');
      form.setError('password', { type: 'server', message: msg });
    },
  });

  useEffect(() => {
    document.title = '登入 | 車輛管理系統';
  }, []);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4">
      <div className="w-full max-w-md space-y-4">
        <Card>
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Truck className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">車輛管理系統</CardTitle>
            <CardDescription>請使用您的帳號密碼登入</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            >
              <div className="space-y-2">
                <Label htmlFor="username">帳號</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="username"
                  {...form.register('username')}
                />
                {form.formState.errors.username && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.username.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密碼</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••"
                  {...form.register('password')}
                />
                {form.formState.errors.password && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={mutation.isPending}
              >
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                登入
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card className="border-dashed bg-muted/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              DEMO ONLY · 僅用於 MVP 驗收
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs text-muted-foreground">
            <div>
              <span className="font-mono font-semibold">admin</span> /{' '}
              <span className="font-mono">admin123</span> — 管理者（可管理員工）
            </div>
            <div>
              <span className="font-mono font-semibold">user</span> /{' '}
              <span className="font-mono">user123</span> — 一般使用者（僅車輛）
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
