import { Database, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';
import { ACCESS_MATRIX, type MatrixCell } from '../lib/permissions';

const principles = [
  { icon: <UserCheck size={20} />, title: 'Role-based access', desc: 'Patients, physicians, nurses and reception each have their own portal. Patients, physicians, nurses and reception each have their own portal. The app only requests the data a role is entitled to.' },
  { icon: <ShieldCheck size={20} />, title: 'Accountable staff', desc: 'Staff sign in with an individual access code. Deactivated accounts are refused and the attempt is logged.' },
  { icon: <Database size={20} />, title: 'Everything is audited', desc: 'Lookups, family alerts, reviews and sign-ins are recorded with the responsible account. Patients can see every access to their own record.' },
  { icon: <EyeOff size={20} />, title: 'No biometric images stored', desc: 'Only an enrolment flag is kept — no face images or fingerprint data exist in the system.' },
  { icon: <Lock size={20} />, title: 'Confirmed means confirmed', desc: 'Information a patient enters is marked Unconfirmed until a physician reviews it.' },
];

const tone = (c: MatrixCell) =>
  c === '—' ? 'text-slate-300' : c === 'View' || c === 'Own only' ? 'text-slate-600' : 'font-semibold text-teal-700';

export default function Privacy() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Privacy & Security" subtitle="Who can see and do what in LifeLink." />
      <Card className="mb-6 overflow-x-auto p-2 sm:p-4">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
              <th className="px-3 py-2.5">Data / action</th><th className="px-3 py-2.5">Patient</th><th className="px-3 py-2.5">Physician</th><th className="px-3 py-2.5">Nurse</th><th className="px-3 py-2.5">Reception</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ACCESS_MATRIX.map((r) => (
              <tr key={r.label}>
                <td className="px-3 py-2.5 font-medium text-navy">{r.label}</td>
                {([r.patient, r.doctor, r.nurse, r.receptionist] as MatrixCell[]).map((c, i) => (
                  <td key={i} className={`px-3 py-2.5 text-xs ${tone(c)}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="space-y-4">
        {principles.map((p) => (
          <Card key={p.title} className="flex gap-4 p-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">{p.icon}</span>
            <div><h2 className="font-bold text-navy">{p.title}</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">{p.desc}</p></div>
          </Card>
        ))}
      </div>
      <Card className="mt-6 border-red-200 bg-red-50 p-6">
        <h2 className="font-bold text-red-800">Important</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-red-800">
          <li>A stored blood type never replaces laboratory typing and crossmatching before a transfusion.</li>
          <li>This is a prototype: use fictional data only, never a real National ID or medical record.</li>
        </ul>
      </Card>
    </div>
  );
}
