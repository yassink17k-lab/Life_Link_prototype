import type { ReactNode } from 'react';
import { AlertTriangle, BadgeCheck, CircleHelp, CircleAlert, Lock } from 'lucide-react';
import type { InfoStatus } from '../lib/types';

export function StatusBadge({ status }: { status: InfoStatus }) {
  const styles: Record<InfoStatus, string> = {
    confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    unconfirmed: 'bg-amber-50 text-amber-700 border-amber-200',
    unknown: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const labels: Record<InfoStatus, string> = {
    confirmed: 'Confirmed',
    unconfirmed: 'Unconfirmed',
    unknown: 'Unknown',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status === 'confirmed' && <BadgeCheck size={13} />}
      {status === 'unconfirmed' && <AlertTriangle size={13} />}
      {status === 'unknown' && <CircleHelp size={13} />}
      {labels[status]}
    </span>
  );
}

export function VerifyBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
      <BadgeCheck size={13} /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
      <CircleAlert size={13} /> Unverified
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Alert({
  kind,
  children,
}: {
  kind: 'success' | 'error' | 'warning' | 'info';
  children: ReactNode;
}) {
  const styles = {
    success: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    error: 'bg-red-50 border-red-300 text-red-800',
    warning: 'bg-amber-50 border-amber-300 text-amber-900',
    info: 'bg-sky-50 border-sky-300 text-sky-900',
  } as const;
  const icons = {
    success: <BadgeCheck size={18} className="mt-0.5 shrink-0" />,
    error: <CircleAlert size={18} className="mt-0.5 shrink-0" />,
    warning: <AlertTriangle size={18} className="mt-0.5 shrink-0" />,
    info: <CircleHelp size={18} className="mt-0.5 shrink-0" />,
  };
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${styles[kind]}`}
      role="alert"
    >
      {icons[kind]}
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20';

export function PrimaryButton({
  children,
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-navy/15 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sky-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
      <div className="text-slate-300">{icon}</div>
      <p className="font-semibold text-navy">{title}</p>
      {children && <div className="text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function LockedPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-500">
        <Lock size={15} />
      </span>
      <div>
        <p className="text-sm font-semibold text-navy">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{children}</p>
      </div>
    </div>
  );
}

export function StatCard({ label, value, icon, accent }: { label: string; value: ReactNode; icon: ReactNode; accent: string }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>{icon}</span>
      <div>
        <p className="text-2xl font-extrabold text-navy">{value}</p>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
    </Card>
  );
}

export const fmt = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const ageOf = (dob: string | null) =>
  dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : null;
