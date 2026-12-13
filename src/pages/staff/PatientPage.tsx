import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import type { PatientView } from '../../lib/types';
import { FamilyAlertPanel, PhysicianReview, RecordView, VerificationDesk } from '../../components/RecordParts';
import { Alert, Card, PageHeader } from '../../components/ui';

const methods = { national_id: 'National ID', face: 'face scan', fingerprint: 'fingerprint' } as const;

export default function PatientPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { staff, role, policy } = useStaff();
  const via = (params.get('via') as keyof typeof methods) in methods ? (params.get('via') as keyof typeof methods) : 'national_id';
  const [patient, setPatient] = useState<PatientView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const logged = useRef(false);

  useEffect(() => {
    setLoading(true);
    api.getPatientView(role, id)
      .then(async (p) => {
        setPatient(p);
        if (p && !logged.current) {
          logged.current = true;
          await api.recordIdentification(via, via === 'national_id' ? p.national_id : methods[via], p.id, staff);
          await api.logActivity(staff.staff_code, 'staff', 'record_opened', `${staff.full_name} opened the record of ${p.full_name}.`);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load the record.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, role, version]);

  const back = (
    <Link to={`${policy.base}/find`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
      <ArrowLeft size={15} /> New search
    </Link>
  );

  if (loading && !patient) return <p className="text-sm text-slate-400">Loading record…</p>;
  if (error) return <Alert kind="error">{error}</Alert>;
  if (!patient) {
    return (
      <Card className="p-8 text-center">
        <p className="font-bold text-navy">Record not found</p>
        <div className="mt-3">{back}</div>
      </Card>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <PageHeader title="Patient record" actions={back} />
      <RecordView patient={patient} policy={policy} via={methods[via]} />
      {role === 'doctor' && <PhysicianReview key={version} patient={patient} staff={staff} onSaved={() => setVersion((v) => v + 1)} />}
      {role === 'receptionist' && <VerificationDesk key={version} patient={patient} staff={staff} onSaved={() => setVersion((v) => v + 1)} />}
      {policy.notifyFamily && <FamilyAlertPanel patient={patient} staff={staff} />}
    </div>
  );
}
