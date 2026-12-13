import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Fingerprint, IdCard, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import { Alert, Card, PageHeader, PrimaryButton, inputClass } from '../../components/ui';

export default function Find() {
  const { staff, policy } = useStaff();
  const navigate = useNavigate();
  const [nid, setNid] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [none, setNone] = useState(false);

  async function search(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setNone(false);
    if (!/^\d{9}$/.test(nid.trim())) {
      setError('Enter the 9-digit National ID.');
      return;
    }
    setBusy(true);
    try {
      const id = await api.findPatientIdByNationalId(nid);
      if (!id) {
        await api.recordIdentification('national_id', nid.trim(), null, staff);
        setNone(true);
        return;
      }
      navigate(`${policy.base}/patients/${id}?via=national_id`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Find a patient" subtitle="Search by National ID. Every search is recorded against your account." />
      <Card className="p-6">
        <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <IdCard size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input className={`${inputClass} pl-10`} placeholder="National ID (9 digits)" inputMode="numeric" value={nid} onChange={(e) => setNid(e.target.value.replace(/\D/g, '').slice(0, 9))} />
          </div>
          <PrimaryButton type="submit" disabled={busy} className="sm:w-44"><Search size={16} /> {busy ? 'Searching…' : 'Search'}</PrimaryButton>
        </form>
        {error && <div className="mt-4"><Alert kind="error">{error}</Alert></div>}
        {none && <div className="mt-4"><Alert kind="warning"><strong>No record found.</strong> No registered patient has this National ID.</Alert></div>}
      </Card>

      {policy.biometricSearch && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to={`${policy.base}/scan/face`}>
            <Card className="flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-teal"><Camera size={22} /></span>
              <div><p className="font-bold text-navy">Face identification</p><p className="text-sm text-slate-500">For patients who cannot speak.</p></div>
            </Card>
          </Link>
          <Link to={`${policy.base}/scan/fingerprint`}>
            <Card className="flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-teal"><Fingerprint size={22} /></span>
              <div><p className="font-bold text-navy">Fingerprint identification</p><p className="text-sm text-slate-500">Scan a finger on the reader.</p></div>
            </Card>
          </Link>
        </div>
      )}
    </div>
  );
}
