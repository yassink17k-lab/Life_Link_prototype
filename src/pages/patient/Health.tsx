import { useEffect, useState } from 'react';
import { api, statusAfterPatientEdit } from '../../lib/api';
import { usePatient } from '../../lib/session';
import type { Patient } from '../../lib/types';
import { Alert, Card, Field, PageHeader, PrimaryButton, StatusBadge, inputClass } from '../../components/ui';

const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export default function Health() {
  const me = usePatient();
  const [p, setP] = useState<Patient | null>(null);
  const [blood, setBlood] = useState('');
  const [allergies, setAllergies] = useState('');
  const [chronic, setChronic] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = (rec: Patient) => {
    setP(rec);
    setBlood(rec.blood_type ?? '');
    setAllergies(rec.drug_allergies ?? '');
    setChronic(rec.chronic_diseases ?? '');
    setNotes(rec.medical_notes ?? '');
  };
  useEffect(() => { api.getOwnRecord(me.id).then(load).catch((e) => setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Failed to load.' })); }, [me.id]);

  if (!p) return msg ? <Alert kind="error">{msg.text}</Alert> : <p className="text-sm text-slate-400">Loading…</p>;

  async function save() {
    if (!p) return;
    setSaving(true);
    setMsg(null);
    try {
      const updated = await api.updateOwnMedical(p.id, {
        blood_type: blood || null,
        blood_type_status: statusAfterPatientEdit(p.blood_type, p.blood_type_status, blood),
        drug_allergies: allergies.trim() || null,
        allergies_status: statusAfterPatientEdit(p.drug_allergies, p.allergies_status, allergies),
        chronic_diseases: chronic.trim() || null,
        chronic_status: statusAfterPatientEdit(p.chronic_diseases, p.chronic_status, chronic),
        medical_notes: notes.trim() || null,
      });
      await api.logActivity(p.id, 'patient', 'medical_info_updated', `${p.full_name} updated their medical information.`);
      load(updated);
      setMsg({ kind: 'success', text: 'Saved. Changed items now wait for physician confirmation.' });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My health information" subtitle="What you enter here is what clinicians see in an emergency." />
      <Card className="p-6">
        {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Blood type">
            <div className="flex items-center gap-2">
              <select className={inputClass} value={blood} onChange={(e) => setBlood(e.target.value)}>
                <option value="">Not recorded</option>
                {BLOOD_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <StatusBadge status={p.blood_type_status} />
            </div>
          </Field>
          <Field label="Drug allergies">
            <div className="flex items-center gap-2">
              <input className={inputClass} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g. Penicillin" />
              <StatusBadge status={p.allergies_status} />
            </div>
          </Field>
          <Field label="Chronic diseases">
            <div className="flex items-center gap-2">
              <input className={inputClass} value={chronic} onChange={(e) => setChronic(e.target.value)} placeholder="e.g. Asthma" />
              <StatusBadge status={p.chronic_status} />
            </div>
          </Field>
          <Field label="Notes for clinicians">
            <input className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
        </div>
        <PrimaryButton className="mt-5" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</PrimaryButton>
      </Card>
    </div>
  );
}
