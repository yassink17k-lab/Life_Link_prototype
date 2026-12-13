import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Hourglass, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import type { PatientView } from '../../lib/types';
import { Alert, Card, PageHeader, StatCard, VerifyBadge, fmt } from '../../components/ui';

export default function ReceptionDashboard() {
  const { staff, role, policy } = useStaff();
  const [patients, setPatients] = useState<PatientView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listPatientViews(role)
      .then(setPatients)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.'))
      .finally(() => setLoading(false));
  }, [role]);

  const pending = patients.filter((p) => p.verification_status !== 'verified');

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${staff.full_name}`} subtitle={policy.tagline} />
      {error && <Alert kind="error">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered patients" value={loading ? '—' : patients.length} icon={<Users size={20} />} accent="bg-teal-50 text-teal-600" />
        <StatCard label="Verified" value={loading ? '—' : patients.length - pending.length} icon={<BadgeCheck size={20} />} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Waiting for verification" value={loading ? '—' : pending.length} icon={<Hourglass size={20} />} accent="bg-amber-50 text-amber-600" />
      </div>
      <Card className="p-5">
        <h3 className="mb-3 font-bold text-navy">Verification queue</h3>
        {loading ? <p className="text-sm text-slate-400">Loading…</p> : pending.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No one is waiting.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pending.map((p) => (
              <li key={p.id}>
                <Link to={`${policy.base}/patients/${p.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-teal-700">
                  <span>
                    <span className="block text-sm font-semibold text-navy">{p.full_name}</span>
                    <span className="text-xs text-slate-400">ID {p.national_id} · registered {fmt(p.created_at)}</span>
                  </span>
                  <VerifyBadge verified={false} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
