import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, SearchCheck, Users, XCircle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import type { IdentificationRecord, PatientView } from '../../lib/types';
import { Alert, Card, PageHeader, StatCard, StatusBadge, fmt } from '../../components/ui';

const labels = { national_id: 'National ID', face: 'Face', fingerprint: 'Fingerprint' } as const;

export default function DoctorDashboard() {
  const { staff, role, policy } = useStaff();
  const [patients, setPatients] = useState<PatientView[]>([]);
  const [ids, setIds] = useState<IdentificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.listPatientViews(role), api.listIdentifications({ limit: 200 })])
      .then(([p, i]) => { setPatients(p); setIds(i); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.'))
      .finally(() => setLoading(false));
  }, [role]);

  const matches = ids.filter((i) => i.result === 'match').length;
  const needsReview = patients.filter(
    (p) => p.blood_type_status !== 'confirmed' || p.allergies_status !== 'confirmed' || p.chronic_status !== 'confirmed'
  );
  const chart = (['national_id', 'face', 'fingerprint'] as const).map((m) => ({
    name: labels[m],
    Match: ids.filter((i) => i.method === m && i.result === 'match').length,
    'No match': ids.filter((i) => i.method === m && i.result === 'no_match').length,
  }));
  const v = (n: number) => (loading ? '—' : n);

  return (
    <div className="space-y-6">
      <PageHeader title={`Good day, ${staff.full_name}`} subtitle={policy.tagline} />
      {error && <Alert kind="error">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered patients" value={v(patients.length)} icon={<Users size={20} />} accent="bg-teal-50 text-teal-600" />
        <StatCard label="Identity verified" value={v(patients.filter((p) => p.verification_status === 'verified').length)} icon={<CheckCircle2 size={20} />} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Successful lookups" value={v(matches)} icon={<SearchCheck size={20} />} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Unsuccessful lookups" value={v(ids.length - matches)} icon={<XCircle size={20} />} accent="bg-red-50 text-red-500" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h3 className="mb-4 font-bold text-navy">Lookups by method</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEF4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip cursor={{ fill: '#F3F8FC' }} />
                <Bar dataKey="Match" fill="#2CBFAE" radius={[6, 6, 0, 0]} />
                <Bar dataKey="No match" fill="#E46A6A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-navy"><ClipboardCheck size={17} className="text-teal-600" /> Awaiting your review</h3>
          {needsReview.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">Everything is confirmed.</p> : (
            <ul className="divide-y divide-slate-100">
              {needsReview.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link to={`${policy.base}/patients/${p.id}`} className="flex items-center justify-between gap-2 py-2.5 hover:text-teal-700">
                    <span className="text-sm font-medium text-navy">{p.full_name}</span>
                    <StatusBadge status={p.blood_type_status === 'confirmed' && p.allergies_status === 'confirmed' ? p.chronic_status ?? 'unknown' : 'unconfirmed'} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 font-bold text-navy">Recent lookups</h3>
        {ids.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">No lookups yet.</p> : (
          <ul className="divide-y divide-slate-100">
            {ids.slice(0, 6).map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                <span><span className="font-medium text-navy">{labels[r.method]}</span> <span className="text-xs text-slate-400">· {r.staff_name ?? '—'} · {fmt(r.created_at)}</span></span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${r.result === 'match' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>{r.result === 'match' ? 'Match' : 'No match'}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to={`${policy.base}/history`} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">Full access history <ArrowRight size={12} /></Link>
      </Card>
    </div>
  );
}
