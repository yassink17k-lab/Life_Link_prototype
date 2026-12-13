import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Fingerprint, IdCard } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import type { IdentificationRecord } from '../../lib/types';
import { Alert, Card, PageHeader, fmt } from '../../components/ui';

const labels = { national_id: 'National ID', face: 'Face', fingerprint: 'Fingerprint' } as const;

export default function NurseDashboard() {
  const { staff, policy } = useStaff();
  const [ids, setIds] = useState<IdentificationRecord[]>([]);
  const [alerts, setAlerts] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.listIdentifications({ staffId: staff.id, limit: 8 }), api.listNotifications({ staffId: staff.id, limit: 200 })])
      .then(([i, n]) => { setIds(i); setAlerts(n.length); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.'));
  }, [staff.id]);

  const actions = [
    { to: `${policy.base}/find`, icon: <IdCard size={22} />, title: 'National ID', desc: 'Look up a patient by ID number' },
    { to: `${policy.base}/scan/face`, icon: <Camera size={22} />, title: 'Face scan', desc: 'Identify an unresponsive patient' },
    { to: `${policy.base}/scan/fingerprint`, icon: <Fingerprint size={22} />, title: 'Fingerprint', desc: 'Identify with the reader' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${staff.full_name}`} subtitle={policy.tagline} />
      {error && <Alert kind="error">{error}</Alert>}
      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((a) => (
          <Link key={a.to} to={a.to}>
            <Card className="group h-full p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-teal transition group-hover:bg-teal group-hover:text-white">{a.icon}</span>
              <h3 className="mt-3 font-bold text-navy">{a.title}</h3>
              <p className="text-sm text-slate-500">{a.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 font-bold text-navy">My recent lookups</h3>
          {ids.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">You haven’t looked anyone up yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {ids.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span><span className="font-medium text-navy">{labels[r.method]}</span> <span className="text-xs text-slate-400">· {fmt(r.created_at)}</span></span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${r.result === 'match' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>{r.result === 'match' ? 'Match' : 'No match'}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Family alerts sent by me</p>
          <p className="mt-2 text-4xl font-extrabold text-navy">{alerts}</p>
        </Card>
      </div>
    </div>
  );
}
