import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Fingerprint, IdCard } from 'lucide-react';
import { api } from '../../lib/api';
import { usePatient } from '../../lib/session';
import type { Patient } from '../../lib/types';
import { Alert, Card, PageHeader, StatusBadge, VerifyBadge } from '../../components/ui';

export default function Overview() {
  const me = usePatient();
  const [p, setP] = useState<Patient | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.getOwnRecord(me.id).then(setP).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.')); }, [me.id]);

  if (error) return <Alert kind="error">{error}</Alert>;
  if (!p) return <p className="text-sm text-slate-400">Loading…</p>;

  const tiles = [
    { icon: <IdCard size={22} />, label: 'National ID', value: p.national_id },
    { icon: <Camera size={22} />, label: 'Face profile', value: p.face_enrolled ? 'Enrolled' : 'Not enrolled' },
    { icon: <Fingerprint size={22} />, label: 'Fingerprint', value: p.fingerprint_enrolled ? 'Enrolled' : 'Not enrolled' },
  ];
  const fields = [
    ['Blood type', p.blood_type ?? 'Not recorded', p.blood_type_status],
    ['Drug allergies', p.drug_allergies ?? 'None recorded', p.allergies_status],
    ['Chronic diseases', p.chronic_diseases ?? 'None recorded', p.chronic_status],
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${p.full_name.split(' ')[0]}`} subtitle="This is your private record. Only you can edit it, and you can see everyone who has opened it." actions={<VerifyBadge verified={p.verification_status === 'verified'} />} />
      {p.verification_status !== 'verified' && (
        <Alert kind="info">Your identity has not been verified yet. Visit the hospital registration desk with your ID document — reception will complete verification and enrol your biometrics.</Alert>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <Card key={t.label} className="flex items-center gap-3 p-4">
            <span className="text-teal-600">{t.icon}</span>
            <div><p className="text-xs text-slate-400">{t.label}</p><p className="font-bold text-navy">{t.value}</p></div>
          </Card>
        ))}
      </div>
      <Card className="p-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold text-navy">Medical summary</h2>
          <Link to="/patient/health" className="text-sm font-semibold text-teal-700">Update</Link>
        </div>
        {fields.map(([l, v, s]) => (
          <div key={l} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{l}</p><p className="text-sm font-medium text-navy">{v}</p></div>
            <StatusBadge status={s} />
          </div>
        ))}
        <p className="mt-3 text-xs text-slate-500">Information you enter is shown as <strong>Unconfirmed</strong> until a physician reviews it.</p>
      </Card>
    </div>
  );
}
