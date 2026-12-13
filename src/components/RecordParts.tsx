import { useEffect, useState } from 'react';
import {
  AlertTriangle, BadgeCheck, BellRing, Camera, Droplets, Fingerprint, IdCard, MailCheck,
  Phone, Pill, ShieldCheck, Stethoscope,
} from 'lucide-react';
import { api, type MedicalValues } from '../lib/api';
import type { EmergencyContact, InfoStatus, PatientView, StaffMember } from '../lib/types';
import {
  Alert, Card, EmptyState, Field, LockedPanel, PrimaryButton, StatusBadge, VerifyBadge,
  ageOf, inputClass,
} from './ui';
import type { RolePolicy } from '../lib/permissions';

const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

function InfoRow({ icon, label, value, status }: { icon: React.ReactNode; label: string; value: string; status: InfoStatus }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 text-teal-600">{icon}</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-0.5 text-sm font-medium text-navy">{value}</p>
        </div>
      </div>
      <StatusBadge status={status} />
    </div>
  );
}

/** Patient record as seen by staff — renders only what the role was given. */
export function RecordView({ patient, policy, via }: { patient: PatientView; policy: RolePolicy; via: string }) {
  const age = ageOf(patient.date_of_birth);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 bg-navy px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/20 text-2xl font-extrabold text-teal">
            {patient.full_name.charAt(0)}
          </span>
          <div>
            <h2 className="text-xl font-bold">{patient.full_name}</h2>
            <p className="text-sm text-slate-300">
              National ID {patient.national_id}
              {age !== null && ` · ${age} yrs`}
              {patient.gender ? ` · ${patient.gender}` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <VerifyBadge verified={patient.verification_status === 'verified'} />
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
            Identified by {via}
          </span>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center gap-2 font-bold text-navy">
            <Stethoscope size={18} className="text-teal-600" /> Medical information
          </h3>
          {policy.viewMedical ? (
            <>
              <InfoRow icon={<Droplets size={17} />} label="Blood type" value={patient.blood_type ?? 'Not recorded'} status={patient.blood_type_status ?? 'unknown'} />
              <InfoRow icon={<Pill size={17} />} label="Drug allergies" value={patient.drug_allergies ?? 'None recorded'} status={patient.allergies_status ?? 'unknown'} />
              <InfoRow icon={<Stethoscope size={17} />} label="Chronic diseases" value={patient.chronic_diseases ?? 'None recorded'} status={patient.chronic_status ?? 'unknown'} />
              {patient.medical_notes && (
                <p className="mt-3 rounded-xl bg-skyblue-light px-4 py-3 text-sm text-slate-600">
                  <span className="font-semibold text-navy">Notes: </span>{patient.medical_notes}
                </p>
              )}
            </>
          ) : (
            <LockedPanel title="Restricted for your role">
              Medical information is only available to clinical staff. If a clinician needs it, they can open this record from their own portal.
            </LockedPanel>
          )}
        </div>

        <div className="space-y-4">
          {policy.viewPatientContactInfo ? (
            <div className="rounded-xl border border-slate-200 px-4 py-3 text-sm">
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Phone size={13} /> Contact details
              </p>
              <p className="font-medium text-navy">{patient.phone || 'No phone on file'}</p>
              <p className="text-slate-500">{patient.address || 'No address on file'}</p>
            </div>
          ) : (
            <LockedPanel title="Contact details hidden">Phone and address are not part of the nursing view.</LockedPanel>
          )}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
              <Camera size={16} className="text-teal-600" />
              <span className="text-slate-600">Face: <strong className="text-navy">{patient.face_enrolled ? 'Enrolled' : 'No'}</strong></span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
              <Fingerprint size={16} className="text-teal-600" />
              <span className="text-slate-600">Print: <strong className="text-navy">{patient.fingerprint_enrolled ? 'Enrolled' : 'No'}</strong></span>
            </div>
          </div>
          {policy.viewMedical && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-xs leading-relaxed text-amber-900">
                <strong>Transfusion notice:</strong> a stored blood type never replaces laboratory typing and crossmatching.
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Staff-side contacts: read-only list + family alert. */
export function FamilyAlertPanel({ patient, staff, onSent }: { patient: PatientView; staff: StaffMember; onSent?: () => void }) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [selected, setSelected] = useState('');
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [c, n] = await Promise.all([api.listContacts(patient.id), api.listNotifications({ patientId: patient.id, limit: 50 })]);
        setContacts(c);
        setSelected(c[0]?.id ?? '');
        setSentTo(n.map((x) => x.contact_id ?? ''));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load contacts.');
      } finally {
        setLoading(false);
      }
    })();
  }, [patient.id]);

  async function send() {
    const contact = contacts.find((c) => c.id === selected);
    if (!contact) return;
    setSending(true);
    setError(null);
    setOk(null);
    try {
      await api.sendNotification(
        patient.id,
        contact.id,
        `${patient.full_name} has been admitted to hospital and your presence is requested. Please contact the hospital reception.`,
        staff
      );
      await api.logActivity(staff.staff_code, 'staff', 'family_alert_sent', `${staff.full_name} alerted ${contact.full_name} (${contact.relationship ?? 'contact'}) for ${patient.full_name}.`);
      setSentTo((s) => [contact.id, ...s]);
      setOk(`Alert sent to ${contact.full_name} (${contact.phone}).`);
      onSent?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the alert.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="p-5">
      <h3 className="mb-4 flex items-center gap-2 font-bold text-navy">
        <BellRing size={18} className="text-teal-600" /> Notify family
      </h3>
      {error && <div className="mb-3"><Alert kind="error">{error}</Alert></div>}
      {ok && (
        <div className="mb-3">
          <Alert kind="success"><span className="flex items-center gap-1.5 font-semibold"><MailCheck size={15} /> {ok}</span></Alert>
        </div>
      )}
      {loading ? (
        <p className="text-sm text-slate-400">Loading contacts…</p>
      ) : contacts.length === 0 ? (
        <EmptyState icon={<Phone size={28} />} title="No emergency contacts on file">The patient has not registered anyone to notify.</EmptyState>
      ) : (
        <div className="space-y-2">
          {contacts.map((c) => (
            <label
              key={c.id}
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition ${
                selected === c.id ? 'border-teal-400 bg-teal-50' : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <input type="radio" name="contact" checked={selected === c.id} onChange={() => setSelected(c.id)} className="accent-teal-600" />
                <span>
                  <span className="block text-sm font-semibold text-navy">
                    {c.full_name}
                    {c.is_primary && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase text-teal">Primary</span>}
                  </span>
                  <span className="block text-xs text-slate-500">{c.relationship} · {c.phone}</span>
                </span>
              </span>
              {sentTo.includes(c.id) && <span className="text-[11px] font-semibold text-emerald-600">Alerted</span>}
            </label>
          ))}
          <PrimaryButton className="mt-2 w-full" onClick={send} disabled={!selected || sending}>
            <BellRing size={16} /> {sending ? 'Sending…' : 'Send emergency alert'}
          </PrimaryButton>
        </div>
      )}
    </Card>
  );
}

function ReviewField({
  label, children, confirmed, onConfirm, enabled,
}: { label: string; children: React.ReactNode; confirmed: boolean; onConfirm: (v: boolean) => void; enabled: boolean }) {
  return (
    <Field label={label}>
      {children}
      <span className={`mt-1.5 flex items-center gap-2 text-xs ${enabled ? 'text-slate-600' : 'text-slate-300'}`}>
        <input type="checkbox" className="accent-teal-600" checked={confirmed} disabled={!enabled} onChange={(e) => onConfirm(e.target.checked)} />
        Clinically confirmed
      </span>
    </Field>
  );
}

/** Physician only: correct values and confirm them. */
export function PhysicianReview({ patient, staff, onSaved }: { patient: PatientView; staff: StaffMember; onSaved: () => void }) {
  const [blood, setBlood] = useState(patient.blood_type ?? '');
  const [allergies, setAllergies] = useState(patient.drug_allergies ?? '');
  const [chronic, setChronic] = useState(patient.chronic_diseases ?? '');
  const [notes, setNotes] = useState(patient.medical_notes ?? '');
  const [cb, setCb] = useState(patient.blood_type_status === 'confirmed');
  const [ca, setCa] = useState(patient.allergies_status === 'confirmed');
  const [cc, setCc] = useState(patient.chronic_status === 'confirmed');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const st = (value: string, confirmed: boolean): InfoStatus => (!value.trim() ? 'unknown' : confirmed ? 'confirmed' : 'unconfirmed');

  async function save() {
    setSaving(true);
    setMsg(null);
    const values: MedicalValues = {
      blood_type: blood || null,
      blood_type_status: st(blood, cb),
      drug_allergies: allergies.trim() || null,
      allergies_status: st(allergies, ca),
      chronic_diseases: chronic.trim() || null,
      chronic_status: st(chronic, cc),
      medical_notes: notes.trim() || null,
    };
    try {
      await api.reviewMedical(patient.id, values);
      await api.logActivity(staff.staff_code, 'staff', 'medical_info_reviewed', `${staff.full_name} reviewed the medical record of ${patient.full_name}.`);
      setMsg({ kind: 'success', text: 'Medical record updated.' });
      onSaved();
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <h3 className="mb-1 flex items-center gap-2 font-bold text-navy"><ShieldCheck size={18} className="text-teal-600" /> Physician review</h3>
      <p className="mb-4 text-xs text-slate-500">Only a physician can mark patient-entered information as confirmed.</p>
      {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <ReviewField label="Blood type" confirmed={cb} onConfirm={setCb} enabled={!!blood}>
          <select className={inputClass} value={blood} onChange={(e) => setBlood(e.target.value)}>
            <option value="">Not recorded</option>
            {BLOOD_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </ReviewField>
        <ReviewField label="Drug allergies" confirmed={ca} onConfirm={setCa} enabled={!!allergies.trim()}>
          <input className={inputClass} value={allergies} onChange={(e) => setAllergies(e.target.value)} />
        </ReviewField>
        <ReviewField label="Chronic diseases" confirmed={cc} onConfirm={setCc} enabled={!!chronic.trim()}>
          <input className={inputClass} value={chronic} onChange={(e) => setChronic(e.target.value)} />
        </ReviewField>
        <Field label="Clinical notes">
          <input className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
      <PrimaryButton className="mt-4" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save review'}</PrimaryButton>
    </Card>
  );
}

/** Reception only: ID document check and biometric enrolment. */
export function VerificationDesk({ patient, staff, onSaved }: { patient: PatientView; staff: StaffMember; onSaved: () => void }) {
  const [verified, setVerified] = useState(patient.verification_status === 'verified');
  const [face, setFace] = useState(patient.face_enrolled);
  const [print, setPrint] = useState(patient.fingerprint_enrolled);
  const [busy, setBusy] = useState<'face' | 'print' | 'save' | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const capture = async (kind: 'face' | 'print') => {
    setBusy(kind);
    await new Promise((r) => setTimeout(r, 1600));
    if (kind === 'face') setFace(true);
    else setPrint(true);
    setBusy(null);
  };

  async function save() {
    setBusy('save');
    setMsg(null);
    try {
      await api.setVerification(patient.id, {
        verification_status: verified ? 'verified' : 'unverified',
        face_enrolled: face,
        fingerprint_enrolled: print,
      });
      await api.logActivity(staff.staff_code, 'staff', 'identity_verification', `${staff.full_name} updated identity verification for ${patient.full_name} (${verified ? 'verified' : 'unverified'}).`);
      setMsg({ kind: 'success', text: 'Verification saved.' });
      onSaved();
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Could not save.' });
    } finally {
      setBusy(null);
    }
  }

  const row = 'flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3';
  return (
    <Card className="p-6">
      <h3 className="mb-1 flex items-center gap-2 font-bold text-navy"><IdCard size={18} className="text-teal-600" /> Identity verification</h3>
      <p className="mb-4 text-xs text-slate-500">Check the patient’s identity document in person, then enrol biometrics.</p>
      {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="space-y-2.5">
        <label className={`${row} cursor-pointer`}>
          <span className="flex items-center gap-2.5 text-sm font-medium text-navy"><BadgeCheck size={17} className="text-teal-600" /> Identity document checked</span>
          <input type="checkbox" className="h-4 w-4 accent-teal-600" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
        </label>
        <div className={row}>
          <span className="flex items-center gap-2.5 text-sm font-medium text-navy"><Camera size={17} className="text-teal-600" /> Face profile</span>
          {face ? <span className="text-xs font-semibold text-emerald-600">Enrolled</span> : (
            <button className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50" disabled={busy !== null} onClick={() => capture('face')}>
              {busy === 'face' ? 'Capturing…' : 'Capture'}
            </button>
          )}
        </div>
        <div className={row}>
          <span className="flex items-center gap-2.5 text-sm font-medium text-navy"><Fingerprint size={17} className="text-teal-600" /> Fingerprint</span>
          {print ? <span className="text-xs font-semibold text-emerald-600">Enrolled</span> : (
            <button className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50" disabled={busy !== null} onClick={() => capture('print')}>
              {busy === 'print' ? 'Capturing…' : 'Capture'}
            </button>
          )}
        </div>
      </div>
      <PrimaryButton className="mt-4" onClick={save} disabled={busy !== null}>{busy === 'save' ? 'Saving…' : 'Save verification'}</PrimaryButton>
    </Card>
  );
}
