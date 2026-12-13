import { Link } from 'react-router-dom';
import { ShieldCheck, UserRound } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';

export default function Login() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Sign in" subtitle="Choose how you use LifeLink." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Link to="/login/patient">
          <Card className="group h-full p-7 transition hover:-translate-y-1 hover:shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 transition group-hover:bg-teal group-hover:text-white"><UserRound size={24} /></span>
            <h2 className="mt-4 text-lg font-bold text-navy">I’m a patient</h2>
            <p className="mt-1 text-sm text-slate-500">Manage your medical information and emergency contacts.</p>
          </Card>
        </Link>
        <Link to="/login/staff">
          <Card className="group h-full p-7 transition hover:-translate-y-1 hover:shadow-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-teal"><ShieldCheck size={24} /></span>
            <h2 className="mt-4 text-lg font-bold text-navy">I work at the hospital</h2>
            <p className="mt-1 text-sm text-slate-500">Physicians, nurses and reception staff.</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
