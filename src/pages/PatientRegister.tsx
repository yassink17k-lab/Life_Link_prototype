import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, IdCard, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import type { InfoStatus } from '../lib/types';
import {
  Alert,
  Card,
  Field,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  inputClass,
} from '../components/ui';

interface FormState {
  full_name: string;
  national_id: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  address: string;
  blood_type: string;
  drug_allergies: string;
  chronic_diseases: string;
  medical_notes: string;
  blood_type_status: InfoStatus;
  allergies_status: InfoStatus;
  chronic_status: InfoStatus;
  contact_name: string;
  contact_relationship: string;
  contact_phone: string;
}

const initial: FormState = {
  full_name: '',
  national_id: '',
  date_of_birth: '',
  gender: '',
  phone: '',
  address: '',
  blood_type: '',
  drug_allergies: '',
  chronic_diseases: '',
  medical_notes: '',
  blood_type_status: 'unknown',
  allergies_status: 'unknown',
  chronic_status: 'unknown',
  contact_name: '',
  contact_relationship: '',
  contact_phone: '',
};

export default function PatientRegister() {
  const navigate = useNavigate();
  const { signInPatient } = useSession();
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ nationalId: string } | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (form.full_name.trim().length < 3) e.full_name = 'Please enter the patient full name.';
    if (!/^\d{9}$/.test(form.national_id.trim()))
      e.national_id = 'National ID must be exactly 9 digits.';
    if (!form.date_of_birth) e.date_of_birth = 'Date of birth is required.';
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim()))
      e.phone = 'Please enter a valid phone number.';
    if (form.contact_name.trim() && !/^[+\d][\d\s-]{6,}$/.test(form.contact_phone.trim()))
      e.contact_phone = 'Enter a valid contact phone, or leave the contact blank.';
    if (form.contact_phone.trim() && !form.contact_name.trim())
      e.contact_name = 'Enter the contact name, or leave both fields blank.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const existing = await api.findPatientIdentity(form.national_id.trim());
      if (existing) {
        setErrors({ national_id: 'This National ID is already registered.' });
        setSubmitting(false);
        return;
      }
      const patient = await api.createPatient({
        full_name: form.full_name.trim(),
        national_id: form.national_id.trim(),
        date_of_birth: form.date_of_birth,
        gender: form.gender || null,
        phone: form.phone.trim(),
        address: form.address.trim() || null,
        blood_type: form.blood_type.trim() || null,
        blood_type_status: form.blood_type.trim() ? 'unconfirmed' : 'unknown',
        drug_allergies: form.drug_allergies.trim() || null,
        allergies_status: form.drug_allergies.trim() ? 'unconfirmed' : 'unknown',
        chronic_diseases: form.chronic_diseases.trim() || null,
        chronic_status: form.chronic_diseases.trim() ? 'unconfirmed' : 'unknown',
        medical_notes: form.medical_notes.trim() || null,
        verification_status: 'unverified',
        face_enrolled: false,
        fingerprint_enrolled: false,
      });
      if (form.contact_name.trim() && form.contact_phone.trim()) {
        await api.addContact({
          patient_id: patient.id,
          full_name: form.contact_name.trim(),
          relationship: form.contact_relationship.trim() || 'Relative',
          phone: form.contact_phone.trim(),
          is_primary: true,
        });
      }
      await api.logActivity(
        patient.id,
        'patient',
        'patient_registered',
        `${patient.full_name} (${patient.national_id}) registered as a patient.`
      );
      signInPatient({ id: patient.id, full_name: patient.full_name, national_id: patient.national_id });
      setDone({ nationalId: patient.national_id });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="animate-fade-up p-8 text-center">
          <CheckCircle2 size={48} className="mx-auto text-teal-500" />
          <h1 className="mt-4 text-2xl font-bold text-navy">You are registered</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Your National ID <span className="font-bold text-navy">{done.nationalId}</span> is now on file.
          </p>
          <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
            Your identity is <strong>Unverified</strong>. Visit the hospital registration desk with your ID
            document so reception can verify you and enrol your biometrics.
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <PrimaryButton onClick={() => navigate('/patient')}>
              Open my portal
            </PrimaryButton>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Patient Registration"
        subtitle="Create your profile before an emergency so hospital staff can identify you and reach your family."
      />

      {serverError && (
        <div className="mb-5">
          <Alert kind="error">{serverError}</Alert>
        </div>
      )}

      <form onSubmit={submit} className="space-y-6">
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-navy">
            <IdCard size={18} className="text-teal-600" /> Personal information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={errors.full_name}>
              <input className={inputClass} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} placeholder="e.g. Amina Al-Rashid" />
            </Field>
            <Field label="National ID (9 digits)" error={errors.national_id}>
              <input className={inputClass} value={form.national_id} onChange={(e) => set('national_id', e.target.value.replace(/\D/g, '').slice(0, 9))} placeholder="900123456" inputMode="numeric" />
            </Field>
            <Field label="Date of birth" error={errors.date_of_birth}>
              <input type="date" className={inputClass} value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} />
            </Field>
            <Field label="Gender">
              <select className={inputClass} value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                <option value="">Prefer not to say</option>
                <option>Female</option>
                <option>Male</option>
              </select>
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input className={inputClass} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+971 50 000 0000" />
            </Field>
            <Field label="Address">
              <input className={inputClass} value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="City, street" />
            </Field>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-navy">
            <ShieldCheck size={18} className="text-teal-600" /> Medical information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Blood type">
              <div className="flex gap-2">
                <select className={inputClass} value={form.blood_type} onChange={(e) => set('blood_type', e.target.value)}>
                  <option value="">Not recorded</option>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </Field>
            <Field label="Drug allergies" error={undefined}>
              <div className="flex gap-2">
                <input className={inputClass} value={form.drug_allergies} onChange={(e) => set('drug_allergies', e.target.value)} placeholder="e.g. Penicillin" />
              </div>
            </Field>
            <Field label="Chronic diseases">
              <div className="flex gap-2">
                <input className={inputClass} value={form.chronic_diseases} onChange={(e) => set('chronic_diseases', e.target.value)} placeholder="e.g. Asthma" />
              </div>
            </Field>
            <Field label="Medical notes">
              <input className={inputClass} value={form.medical_notes} onChange={(e) => set('medical_notes', e.target.value)} placeholder="Anything staff should know" />
            </Field>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            A physician reviews this information before it is marked as confirmed.
          </p>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-navy">
            <ShieldCheck size={18} className="text-teal-600" /> Emergency contact
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Contact name" error={errors.contact_name}>
              <input className={inputClass} value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} placeholder="Family member" />
            </Field>
            <Field label="Relationship">
              <input className={inputClass} value={form.contact_relationship} onChange={(e) => set('contact_relationship', e.target.value)} placeholder="e.g. Wife" />
            </Field>
            <Field label="Contact phone" error={errors.contact_phone}>
              <input className={inputClass} value={form.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} placeholder="+971 50 000 0000" />
            </Field>
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton type="submit" disabled={submitting}>
            {submitting ? 'Registering…' : 'Complete registration'}
          </PrimaryButton>
          <Link to="/login/patient">
            <SecondaryButton type="button">I already have an account</SecondaryButton>
          </Link>
        </div>
      </form>
    </div>
  );
}
