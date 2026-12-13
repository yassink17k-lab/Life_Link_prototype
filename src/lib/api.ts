import { isConfigured, supabase } from './supabase';
import { POLICIES } from './permissions';
import type {
  ActivityLog,
  EmergencyContact,
  IdentificationRecord,
  InfoStatus,
  NotificationRecord,
  Patient,
  PatientIdentity,
  PatientView,
  StaffMember,
  StaffRole,
} from './types';

const STAFF_COLUMNS = 'id, staff_code, full_name, role, authorized, access_level';

function db() {
  if (!isConfigured) {
    throw new Error('LifeLink cannot reach its database right now. Please try again in a moment.');
  }
  return supabase;
}

export const staffLabel = (s: StaffMember) => `${s.full_name} (${s.staff_code})`;

export interface MedicalValues {
  blood_type: string | null;
  blood_type_status: InfoStatus;
  drug_allergies: string | null;
  allergies_status: InfoStatus;
  chronic_diseases: string | null;
  chronic_status: InfoStatus;
  medical_notes: string | null;
}

export const api = {
  // ---------- sign-in ----------
  async findStaffByCode(code: string): Promise<StaffMember | null> {
    const { data, error } = await db()
      .from('hospital_staff')
      .select(STAFF_COLUMNS)
      .eq('staff_code', code.trim().toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return data as StaffMember | null;
  },

  async findPatientIdentity(nationalId: string): Promise<PatientIdentity | null> {
    const { data, error } = await db()
      .from('patients')
      .select('id, full_name, national_id')
      .eq('national_id', nationalId.trim())
      .maybeSingle();
    if (error) throw error;
    return data as PatientIdentity | null;
  },

  // ---------- patient (own record only) ----------
  async getOwnRecord(patientId: string): Promise<Patient> {
    const { data, error } = await db().from('patients').select('*').eq('id', patientId).single();
    if (error) throw error;
    return data as Patient;
  },

  async createPatient(values: Omit<Patient, 'id' | 'created_at' | 'updated_at'>): Promise<Patient> {
    const { data, error } = await db().from('patients').insert(values).select().single();
    if (error) throw error;
    return data as Patient;
  },

  async updateOwnMedical(patientId: string, values: MedicalValues): Promise<Patient> {
    const { data, error } = await db()
      .from('patients')
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', patientId)
      .select()
      .single();
    if (error) throw error;
    return data as Patient;
  },

  async accessLogFor(patientId: string, limit = 100) {
    const [ids, notes] = await Promise.all([
      db()
        .from('identification_records')
        .select('id, method, staff_name, created_at')
        .eq('matched_patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(limit),
      db()
        .from('notifications')
        .select('id, staff_name, created_at')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(limit),
    ]);
    if (ids.error) throw ids.error;
    if (notes.error) throw notes.error;
    return {
      lookups: (ids.data ?? []) as Pick<IdentificationRecord, 'id' | 'method' | 'staff_name' | 'created_at'>[],
      alerts: (notes.data ?? []) as Pick<NotificationRecord, 'id' | 'staff_name' | 'created_at'>[],
    };
  },

  // ---------- staff: patient data limited to the role's columns ----------
  async getPatientView(role: StaffRole, id: string): Promise<PatientView | null> {
    const { data, error } = await db().from('patients').select(POLICIES[role].columns).eq('id', id).maybeSingle();
    if (error) throw error;
    return data as unknown as PatientView | null;
  },

  async findPatientIdByNationalId(nationalId: string): Promise<string | null> {
    const { data, error } = await db().from('patients').select('id').eq('national_id', nationalId.trim()).maybeSingle();
    if (error) throw error;
    return (data as { id: string } | null)?.id ?? null;
  },

  async listPatientViews(role: StaffRole): Promise<PatientView[]> {
    const { data, error } = await db().from('patients').select(POLICIES[role].columns).order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as PatientView[];
  },

  async listEnrolledIds(kind: 'face' | 'fingerprint'): Promise<string[]> {
    const { data, error } = await db()
      .from('patients')
      .select('id')
      .eq(kind === 'face' ? 'face_enrolled' : 'fingerprint_enrolled', true)
      .order('created_at');
    if (error) throw error;
    return (data ?? []).map((r: { id: string }) => r.id);
  },

  async setVerification(
    patientId: string,
    values: { verification_status: 'verified' | 'unverified'; face_enrolled: boolean; fingerprint_enrolled: boolean }
  ): Promise<void> {
    const { error } = await db().from('patients').update({ ...values, updated_at: new Date().toISOString() }).eq('id', patientId);
    if (error) throw error;
  },

  async reviewMedical(patientId: string, values: MedicalValues): Promise<void> {
    const { error } = await db().from('patients').update({ ...values, updated_at: new Date().toISOString() }).eq('id', patientId);
    if (error) throw error;
  },

  // ---------- emergency contacts ----------
  async listContacts(patientId: string): Promise<EmergencyContact[]> {
    const { data, error } = await db()
      .from('emergency_contacts')
      .select('*')
      .eq('patient_id', patientId)
      .order('is_primary', { ascending: false });
    if (error) throw error;
    return (data ?? []) as EmergencyContact[];
  },

  async addContact(values: Omit<EmergencyContact, 'id' | 'created_at'>): Promise<void> {
    const { error } = await db().from('emergency_contacts').insert(values);
    if (error) throw error;
  },

  async deleteContact(id: string): Promise<void> {
    const { error } = await db().from('emergency_contacts').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------- identification ----------
  async recordIdentification(
    method: IdentificationRecord['method'],
    searchedValue: string,
    matchedPatientId: string | null,
    staff: StaffMember
  ): Promise<void> {
    const { error } = await db().from('identification_records').insert({
      method,
      searched_value: searchedValue,
      matched_patient_id: matchedPatientId,
      result: matchedPatientId ? 'match' : 'no_match',
      staff_id: staff.id,
      staff_name: staffLabel(staff),
    });
    if (error) throw error;
  },

  async listIdentifications(opts: { staffId?: string; limit?: number } = {}): Promise<IdentificationRecord[]> {
    let q = db().from('identification_records').select('*').order('created_at', { ascending: false });
    if (opts.staffId) q = q.eq('staff_id', opts.staffId);
    const { data, error } = await q.limit(opts.limit ?? 100);
    if (error) throw error;
    return (data ?? []) as IdentificationRecord[];
  },

  // ---------- family alerts ----------
  async sendNotification(patientId: string, contactId: string, message: string, staff: StaffMember): Promise<void> {
    const { error } = await db().from('notifications').insert({
      patient_id: patientId,
      contact_id: contactId,
      staff_id: staff.id,
      staff_name: staffLabel(staff),
      method: 'sms',
      message,
      status: 'simulated',
    });
    if (error) throw error;
  },

  async listNotifications(opts: { staffId?: string; patientId?: string; limit?: number } = {}): Promise<NotificationRecord[]> {
    let q = db().from('notifications').select('*').order('created_at', { ascending: false });
    if (opts.staffId) q = q.eq('staff_id', opts.staffId);
    if (opts.patientId) q = q.eq('patient_id', opts.patientId);
    const { data, error } = await q.limit(opts.limit ?? 100);
    if (error) throw error;
    return (data ?? []) as NotificationRecord[];
  },

  // ---------- audit ----------
  async logActivity(actor: string, actorType: 'staff' | 'patient' | 'system', action: string, detail: string): Promise<void> {
    const { error } = await db().from('activity_logs').insert({ actor, actor_type: actorType, action, detail });
    if (error) throw error;
  },

  async listActivity(limit = 100): Promise<ActivityLog[]> {
    const { data, error } = await db()
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as ActivityLog[];
  },
};

/** Status for a medical field edited by the patient: any change needs physician confirmation. */
export function statusAfterPatientEdit(
  previousValue: string | null,
  previousStatus: InfoStatus,
  nextValue: string
): InfoStatus {
  const next = nextValue.trim();
  if (!next) return 'unknown';
  if (next === (previousValue ?? '')) return previousStatus;
  return 'unconfirmed';
}
