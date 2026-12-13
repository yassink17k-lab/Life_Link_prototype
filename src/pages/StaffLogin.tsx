import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { POLICIES, roleOf } from '../lib/permissions';
import { useSession } from '../lib/session';
import { Alert, Card, Field, PageHeader, PrimaryButton, inputClass } from '../components/ui';

export default function StaffLogin() {
  const navigate = useNavigate();
  const { signInStaff } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!code.trim()) { setError('Enter your staff access code.'); return; }
    setLoading(true);
    try {
      const staff = await api.findStaffByCode(code);
      if (!staff) { setError('This staff code was not recognised.'); return; }
      if (!staff.authorized) {
        await api.logActivity(staff.staff_code, 'staff', 'staff_login_denied', `Deactivated account ${staff.full_name} (${staff.staff_code}) tried to sign in.`);
        setError('This account is deactivated. Please contact your administrator.');
        return;
      }
      const role = roleOf(staff);
      await api.logActivity(staff.staff_code, 'staff', 'staff_login', `${staff.full_name} signed in to the ${POLICIES[role].label.toLowerCase()} portal.`);
      signInStaff(staff, role);
      navigate(POLICIES[role].base);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Staff sign-in" subtitle="Use your personal access code. You will be taken to the portal for your role." />
      <Card className="p-6">
        {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
        <form onSubmit={submit} className="space-y-4">
          <Field label="Staff access code">
            <div className="relative">
              <ShieldCheck size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input className={`${inputClass} pl-10 uppercase`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="LL-XXX-0000" autoComplete="off" />
            </div>
          </Field>
          <PrimaryButton type="submit" className="w-full" disabled={loading}>{loading ? 'Verifying…' : 'Sign in'}</PrimaryButton>
        </form>
        <p className="mt-4 text-center text-xs text-slate-400">Every sign-in is recorded.</p>
      </Card>
    </div>
  );
}
