import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ForbiddenPage() {
  useEffect(() => {
    document.title = '無權限 | 車輛管理系統';
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <ShieldAlert className="h-8 w-8 text-destructive" />
        </div>
        <h1 className="mb-2 text-3xl font-bold">403 — 無權限存取</h1>
        <p className="mb-6 text-muted-foreground">
          您的角色無法存取此頁面，請聯絡管理者或返回儀表板。
        </p>
        <Button asChild>
          <Link to="/dashboard">返回儀表板</Link>
        </Button>
      </div>
    </div>
  );
}
