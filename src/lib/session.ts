import { createContext, useContext } from 'react';
import { POLICIES, type RolePolicy } from './permissions';
import type { PatientIdentity, StaffMember, StaffRole } from './types';

export type UserRole =
  | { role: 'visitor' }
  | { role: 'patient'; patient: PatientIdentity }
  | { role: 'staff'; staff: StaffMember; staffRole: StaffRole };

export interface SessionValue {
  user: UserRole;
  loading: boolean;
  signInPatient: (patient: PatientIdentity) => void;
  signInStaff: (staff: StaffMember, staffRole: StaffRole) => void;
  signOut: () => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

export function useStaff(): { staff: StaffMember; role: StaffRole; policy: RolePolicy } {
  const { user } = useSession();
  if (user.role !== 'staff') throw new Error('useStaff used outside a staff portal');
  return { staff: user.staff, role: user.staffRole, policy: POLICIES[user.staffRole] };
}

export function usePatient(): PatientIdentity {
  const { user } = useSession();
  if (user.role !== 'patient') throw new Error('usePatient used outside the patient portal');
  return user.patient;
}

export function homePathFor(user: UserRole): string {
  if (user.role === 'patient') return '/patient';
  if (user.role === 'staff') return POLICIES[user.staffRole].base;
  return '/login';
}

const STORAGE_KEY = 'lifelink_session_v2';

export function loadSession(): UserRole {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { role: 'visitor' };
    const parsed = JSON.parse(raw) as UserRole;
    return parsed.role === 'patient' || parsed.role === 'staff' ? parsed : { role: 'visitor' };
  } catch {
    return { role: 'visitor' };
  }
}

export function saveSession(user: UserRole) {
  try {
    if (user.role === 'visitor') sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable */
  }
}
