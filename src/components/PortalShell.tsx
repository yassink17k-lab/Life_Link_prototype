import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { HeartPulse, LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { useSession } from '../lib/session';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export default function PortalShell({
  portalLabel,
  chipClass,
  userName,
  userMeta,
  nav,
}: {
  portalLabel: string;
  chipClass: string;
  userName: string;
  userMeta: string;
  nav: NavItem[];
}) {
  const { signOut } = useSession();
  const navigate = useNavigate();

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-navy text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-navy'
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-teal">
                <HeartPulse size={20} />
              </span>
              <span className="hidden text-lg font-extrabold tracking-tight text-navy sm:block">
                Life<span className="text-teal-600">Link</span>
              </span>
            </Link>
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${chipClass}`}>
              {portalLabel}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-navy">{userName}</p>
              <p className="text-xs text-slate-500">{userMeta}</p>
            </div>
            <button
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <nav className="flex gap-1.5 overflow-x-auto lg:sticky lg:top-24 lg:h-fit lg:w-56 lg:shrink-0 lg:flex-col">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={link}>
              {n.icon}
              {n.label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
