import type { StaffMember, StaffRole } from './types';

/**
 * Single source of truth for what each staff role may see and do.
 * The data layer builds its SELECT lists from these policies, and the portals
 * only render the controls a role is entitled to.
 */

const BASE_COLUMNS =
  'id, full_name, national_id, date_of_birth, gender, verification_status, face_enrolled, fingerprint_enrolled, created_at, updated_at';
const CONTACT_COLUMNS = 'phone, address';
const MEDICAL_COLUMNS =
  'blood_type, blood_type_status, drug_allergies, allergies_status, chronic_diseases, chronic_status, medical_notes';

export interface RolePolicy {
  label: string;
  base: string;
  tagline: string;
  /** SELECT list used whenever this role reads a patient row. */
  columns: string;
  viewPatientContactInfo: boolean;
  viewMedical: boolean;
  editMedical: boolean;
  verifyIdentity: boolean;
  biometricSearch: boolean;
  notifyFamily: boolean;
  viewFullAudit: boolean;
}

export const POLICIES: Record<StaffRole, RolePolicy> = {
  doctor: {
    label: 'Physician',
    base: '/doctor',
    tagline: 'Full clinical view. Reviews and confirms medical information.',
    columns: [BASE_COLUMNS, CONTACT_COLUMNS, MEDICAL_COLUMNS].join(', '),
    viewPatientContactInfo: true,
    viewMedical: true,
    editMedical: true,
    verifyIdentity: false,
    biometricSearch: true,
    notifyFamily: true,
    viewFullAudit: true,
  },
  nurse: {
    label: 'Nurse',
    base: '/nurse',
    tagline: 'Medical summary for bedside care. No contact details or editing.',
    columns: [BASE_COLUMNS, MEDICAL_COLUMNS].join(', '),
    viewPatientContactInfo: false,
    viewMedical: true,
    editMedical: false,
    verifyIdentity: false,
    biometricSearch: true,
    notifyFamily: true,
    viewFullAudit: false,
  },
  receptionist: {
    label: 'Reception',
    base: '/reception',
    tagline: 'Registration desk. Verifies identity; never sees medical data.',
    columns: [BASE_COLUMNS, CONTACT_COLUMNS].join(', '),
    viewPatientContactInfo: true,
    viewMedical: false,
    editMedical: false,
    verifyIdentity: true,
    biometricSearch: false,
    notifyFamily: true,
    viewFullAudit: false,
  },
};

/** Derive the portal role from the staff record. Unknown roles get least privilege. */
export function roleOf(staff: Pick<StaffMember, 'role' | 'staff_code'> & { portal_role?: StaffRole }): StaffRole {
  if (staff.portal_role) return staff.portal_role;
  const r = staff.role.toLowerCase();
  if (/physician|doctor|surgeon/.test(r)) return 'doctor';
  if (/nurse/.test(r)) return 'nurse';
  if (/reception|front desk|registration/.test(r)) return 'receptionist';
  const prefix = staff.staff_code.split('-')[1];
  if (prefix === 'DOC') return 'doctor';
  if (prefix === 'NUR') return 'nurse';
  return 'receptionist';
}

export type MatrixCell = 'Edit' | 'Manage' | 'View' | 'Own only' | 'Yes' | '—';

export const ACCESS_MATRIX: { label: string; patient: MatrixCell; doctor: MatrixCell; nurse: MatrixCell; receptionist: MatrixCell }[] = [
  { label: 'Name, National ID, age, gender', patient: 'Own only', doctor: 'View', nurse: 'View', receptionist: 'View' },
  {
    label: 'Phone and address',
    patient: 'Own only',
    doctor: POLICIES.doctor.viewPatientContactInfo ? 'View' : '—',
    nurse: POLICIES.nurse.viewPatientContactInfo ? 'View' : '—',
    receptionist: POLICIES.receptionist.viewPatientContactInfo ? 'View' : '—',
  },
  {
    label: 'Blood type, allergies, chronic conditions',
    patient: 'Edit',
    doctor: POLICIES.doctor.editMedical ? 'Edit' : 'View',
    nurse: POLICIES.nurse.viewMedical ? 'View' : '—',
    receptionist: POLICIES.receptionist.viewMedical ? 'View' : '—',
  },
  { label: 'Emergency contacts', patient: 'Manage', doctor: 'View', nurse: 'View', receptionist: 'View' },
  { label: 'Identify by National ID', patient: '—', doctor: 'Yes', nurse: 'Yes', receptionist: 'Yes' },
  {
    label: 'Identify by face or fingerprint',
    patient: '—',
    doctor: POLICIES.doctor.biometricSearch ? 'Yes' : '—',
    nurse: POLICIES.nurse.biometricSearch ? 'Yes' : '—',
    receptionist: POLICIES.receptionist.biometricSearch ? 'Yes' : '—',
  },
  {
    label: 'Verify identity and enrol biometrics',
    patient: '—',
    doctor: POLICIES.doctor.verifyIdentity ? 'Yes' : '—',
    nurse: POLICIES.nurse.verifyIdentity ? 'Yes' : '—',
    receptionist: POLICIES.receptionist.verifyIdentity ? 'Yes' : '—',
  },
  { label: 'Send family alert', patient: '—', doctor: 'Yes', nurse: 'Yes', receptionist: 'Yes' },
  {
    label: 'See who accessed a record',
    patient: 'Own only',
    doctor: POLICIES.doctor.viewFullAudit ? 'View' : 'Own only',
    nurse: 'Own only',
    receptionist: 'Own only',
  },
];
