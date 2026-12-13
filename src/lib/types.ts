export type InfoStatus = 'confirmed' | 'unconfirmed' | 'unknown';

export type VerificationStatus = 'verified' | 'unverified';

export type StaffRole = 'doctor' | 'nurse' | 'receptionist';

export interface Patient {
  id: string;
  full_name: string;
  national_id: string;
  date_of_birth: string | null;
  gender: string | null;
  phone: string | null;
  address: string | null;
  blood_type: string | null;
  blood_type_status: InfoStatus;
  drug_allergies: string | null;
  allergies_status: InfoStatus;
  chronic_diseases: string | null;
  chronic_status: InfoStatus;
  medical_notes: string | null;
  verification_status: VerificationStatus;
  face_enrolled: boolean;
  fingerprint_enrolled: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * What a staff member can receive about a patient. Identity fields are always
 * present; contact and medical fields only exist when the staff role is allowed
 * to read them (the query itself never selects the other columns).
 */
export type PatientView = Pick<
  Patient,
  | 'id'
  | 'full_name'
  | 'national_id'
  | 'date_of_birth'
  | 'gender'
  | 'verification_status'
  | 'face_enrolled'
  | 'fingerprint_enrolled'
  | 'created_at'
  | 'updated_at'
> &
  Partial<
    Pick<
      Patient,
      | 'phone'
      | 'address'
      | 'blood_type'
      | 'blood_type_status'
      | 'drug_allergies'
      | 'allergies_status'
      | 'chronic_diseases'
      | 'chronic_status'
      | 'medical_notes'
    >
  >;

export interface PatientIdentity {
  id: string;
  full_name: string;
  national_id: string;
}

export interface EmergencyContact {
  id: string;
  patient_id: string;
  full_name: string;
  relationship: string | null;
  phone: string;
  is_primary: boolean;
  created_at: string;
}

export interface StaffMember {
  id: string;
  staff_code: string;
  full_name: string;
  role: string;
  authorized: boolean;
  access_level: string;
  portal_role?: StaffRole;
}

export interface IdentificationRecord {
  id: string;
  method: 'national_id' | 'face' | 'fingerprint';
  searched_value: string | null;
  matched_patient_id: string | null;
  result: 'match' | 'no_match';
  staff_id: string | null;
  staff_name: string | null;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  patient_id: string;
  contact_id: string | null;
  staff_id: string | null;
  staff_name: string | null;
  method: string;
  message: string;
  status: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor: string | null;
  actor_type: string;
  action: string;
  detail: string | null;
  created_at: string;
}
