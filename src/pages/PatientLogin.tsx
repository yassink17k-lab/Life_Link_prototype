import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { Alert, Card, Field, PageHeader, PrimaryButton, inputClass } from '../components/ui';

export default function PatientLogin() {
  const navigate = useNavigate();
  const { signInPatient } = useSession();
  const [nid, setNid] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!/^\d{9}$/.test(nid.trim())) { setError('Enter your 9-digit National ID.'); return; }
    setLoading(true);
    try {
      const patient = await api.findPatientIdentity(nid);
      if (!patient) { setError('No patient is registered with this National ID.'); return; }
      await api.logActivity(patient.id, 'patient', 'patient_login', `${patient.full_name} signed in.`);
      signInPatient(patient);
      navigate('/patient');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Patient sign-in" subtitle="Sign in with the National ID you registered with." />
      <Card className="p-6">
        {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
        <form onSubmit={submit} className="space-y-4">
          <Field label="National ID">
            <div className="relative">
              <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input className={`${inputClass} pl-10`} value={nid} onChange={(e) => setNid(e.target.value.replace(/\D/g, '').slice(0, 9))} inputMode="numeric" placeholder="9 digits" />
            </div>
          </Field>
          <PrimaryButton type="submit" className="w-full" disabled={loading}>{loading ? 'Checking…' : 'Sign in'}</PrimaryButton>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          New here? <Link to="/register" className="font-semibold text-teal-700 underline">Register as a patient</Link>
        </p>
      </Card>
    </div>
  );
}
