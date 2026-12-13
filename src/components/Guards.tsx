import { Navigate, Outlet } from 'react-router-dom';
import { homePathFor, useSession } from '../lib/session';
import type { StaffRole } from '../lib/types';

const Loading = () => <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">Loading…</div>;

export function RequirePatient() {
  const { user, loading } = useSession();
  if (loading) return <Loading />;
  if (user.role === 'patient') return <Outlet />;
  if (user.role === 'staff') return <Navigate to={homePathFor(user)} replace />;
  return <Navigate to="/login/patient" replace />;
}

export function RequireStaff({ role }: { role: StaffRole }) {
  const { user, loading } = useSession();
  if (loading) return <Loading />;
  if (user.role === 'staff' && user.staffRole === role) return <Outlet />;
  if (user.role === 'visitor') return <Navigate to="/login/staff" replace />;
  return <Navigate to={homePathFor(user)} replace />;
}
