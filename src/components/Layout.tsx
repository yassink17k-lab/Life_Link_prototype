import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { HeartPulse, LogOut, Menu, X } from 'lucide-react';
import { homePathFor, useSession } from '../lib/session';

export default function Layout() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-100 hover:text-navy'
    }`;

  const links = (
    <>
      <NavLink to="/" className={linkClass} end onClick={() => setOpen(false)}>Home</NavLink>
      <NavLink to="/about" className={linkClass} onClick={() => setOpen(false)}>About</NavLink>
      <NavLink to="/privacy" className={linkClass} onClick={() => setOpen(false)}>Privacy &amp; Security</NavLink>
    </>
  );

  const auth =
    user.role === 'visitor' ? (
      <>
        <Link to="/register" className="rounded-lg px-3 py-2 text-sm font-semibold text-navy transition hover:bg-slate-100">
          Register
        </Link>
        <Link to="/login" className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy/90">
          Sign in
        </Link>
      </>
    ) : (
      <>
        <Link to={homePathFor(user)} className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy/90">
          Open my portal
        </Link>
        <button
          onClick={async () => {
            await signOut();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <LogOut size={15} /> Sign out
        </button>
      </>
    );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-teal">
              <HeartPulse size={20} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-navy">
              Life<span className="text-teal-600">Link</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">{links}</nav>
          <div className="hidden items-center gap-2 md:flex">{auth}</div>
          <button className="rounded-lg p-2 text-navy md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="flex flex-col gap-1 border-t border-slate-200 bg-white px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
            {links}
            <div className="mt-2 flex gap-2">{auth}</div>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>© LifeLink — emergency patient identification.</p>
          <p>Prototype: all records are fictional; SMS delivery and biometric matching are simulated.</p>
        </div>
      </footer>
    </div>
  );
}
