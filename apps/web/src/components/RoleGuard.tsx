import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/stores/auth';
import type { Role } from '@/types';

interface Props {
  role: Role;
  children?: React.ReactNode;
}

export function RoleGuard({ role, children }: Props) {
  const user = useAuth((s) => s.user);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/403" replace />;

  return children ? <>{children}</> : <Outlet />;
}
