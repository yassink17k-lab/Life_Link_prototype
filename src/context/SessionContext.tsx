import { useMemo, useState, type ReactNode } from 'react';
import { SessionContext, loadSession, saveSession, type SessionValue, type UserRole } from '../lib/session';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserRole>(() => loadSession());

  const value = useMemo<SessionValue>(() => {
    const apply = (next: UserRole) => {
      saveSession(next);
      setUser(next);
    };
    return {
      user,
      loading: false,
      signInPatient: (patient) => apply({ role: 'patient', patient }),
      signInStaff: (staff, staffRole) => apply({ role: 'staff', staff, staffRole }),
      signOut: () => apply({ role: 'visitor' }),
    };
  }, [user]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
