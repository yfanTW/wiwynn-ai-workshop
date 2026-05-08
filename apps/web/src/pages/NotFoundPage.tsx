import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  useEffect(() => {
    document.title = '找不到頁面 | 車輛管理系統';
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="text-center">
        <h1 className="mb-2 text-5xl font-bold">404</h1>
        <p className="mb-6 text-muted-foreground">您要找的頁面不存在。</p>
        <Button asChild>
          <Link to="/dashboard">返回儀表板</Link>
        </Button>
      </div>
    </div>
  );
}
