import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import type { ActivityLog, IdentificationRecord, NotificationRecord } from '../../lib/types';
import { Alert, Card, PageHeader, fmt } from '../../components/ui';

const methodLabel = { national_id: 'National ID', face: 'Face', fingerprint: 'Fingerprint' } as const;

export default function History() {
  const { staff, policy } = useStaff();
  const full = policy.viewFullAudit;
  const [ids, setIds] = useState<IdentificationRecord[]>([]);
  const [alerts, setAlerts] = useState<NotificationRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const scope = full ? {} : { staffId: staff.id };
    Promise.all([api.listIdentifications({ ...scope, limit: 100 }), api.listNotifications({ ...scope, limit: 100 }), full ? api.listActivity(100) : Promise.resolve([])])
      .then(([i, n, l]) => { setIds(i); setAlerts(n); setLogs(l); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load history.'))
      .finally(() => setLoading(false));
  }, [full, staff.id]);

  return (
    <div className="space-y-6">
      <PageHeader title={full ? 'Access history' : 'My activity'} subtitle={full ? 'Every lookup, alert and account event across the hospital.' : 'Your own lookups and family alerts.'} />
      {error && <Alert kind="error">{error}</Alert>}
      {loading ? <p className="text-sm text-slate-400">Loading…</p> : (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="mb-3 font-bold text-navy">Patient lookups</h2>
            {ids.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">Nothing recorded yet.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-3">Method</th><th className="py-2 pr-3">Result</th>{full && <th className="py-2 pr-3">Staff</th>}<th className="py-2">When</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {ids.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 pr-3 font-medium text-navy">{methodLabel[r.method]}</td>
                        <td className="py-2 pr-3"><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${r.result === 'match' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>{r.result === 'match' ? 'Match' : 'No match'}</span></td>
                        {full && <td className="py-2 pr-3 text-slate-500">{r.staff_name ?? '—'}</td>}
                        <td className="py-2 text-slate-400">{fmt(r.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 font-bold text-navy">Family alerts</h2>
            {alerts.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">No alerts sent yet.</p> : (
              <ul className="divide-y divide-slate-100">
                {alerts.map((n) => (
                  <li key={n.id} className="py-2.5 text-xs">
                    <p className="font-medium text-navy">Alert sent{full ? ` by ${n.staff_name ?? '—'}` : ''}</p>
                    <p className="text-slate-400">{fmt(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {full && (
            <Card className="p-5 lg:col-span-2">
              <h2 className="mb-3 font-bold text-navy">Account activity</h2>
              <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {logs.map((l) => (
                  <li key={l.id} className="rounded-xl bg-slate-50 px-4 py-2.5">
                    <div className="flex justify-between gap-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{l.action.replace(/_/g, ' ')}</p>
                      <p className="shrink-0 text-[11px] text-slate-400">{fmt(l.created_at)}</p>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{l.detail}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
