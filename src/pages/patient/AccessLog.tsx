import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { api } from '../../lib/api';
import { usePatient } from '../../lib/session';
import { Alert, Card, EmptyState, PageHeader, fmt } from '../../components/ui';

type Row = { id: string; what: string; who: string | null; at: string };
const how = { national_id: 'National ID lookup', face: 'Face identification', fingerprint: 'Fingerprint identification' } as const;

export default function AccessLog() {
  const me = usePatient();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.accessLogFor(me.id).then(({ lookups, alerts }) => {
      const all: Row[] = [
        ...lookups.map((l) => ({ id: l.id, what: `Record opened — ${how[l.method]}`, who: l.staff_name, at: l.created_at })),
        ...alerts.map((a) => ({ id: a.id, what: 'Emergency contact alerted', who: a.staff_name, at: a.created_at })),
      ];
      setRows(all.sort((a, b) => +new Date(b.at) - +new Date(a.at)));
    }).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.'));
  }, [me.id]);

  return (
    <div className="space-y-6">
      <PageHeader title="Who accessed my record" subtitle="Every time hospital staff open your record or contact your family, it appears here." />
      {error && <Alert kind="error">{error}</Alert>}
      {rows === null ? <p className="text-sm text-slate-400">Loading…</p> : rows.length === 0 ? (
        <EmptyState icon={<Eye size={30} />} title="No one has accessed your record" />
      ) : (
        <Card className="divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-col gap-0.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="text-sm font-semibold text-navy">{r.what}</p><p className="text-xs text-slate-500">{r.who ?? 'Hospital staff'}</p></div>
              <p className="text-xs text-slate-400">{fmt(r.at)}</p>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
