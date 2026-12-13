import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, Camera, Fingerprint, HeartPulse, IdCard, ShieldCheck, Stethoscope, UserRound, ClipboardList, Users } from 'lucide-react';
import { Card } from '../components/ui';

const portals = [
  { icon: <UserRound size={22} />, title: 'Patients', desc: 'Keep your blood type, allergies and emergency contacts up to date — and see exactly who has opened your record.', to: '/login/patient' },
  { icon: <Stethoscope size={22} />, title: 'Physicians', desc: 'Full clinical view. Review patient-entered information and confirm it so the whole team can rely on it.', to: '/login/staff' },
  { icon: <ClipboardList size={22} />, title: 'Nurses', desc: 'A focused medical summary for bedside care, with identification tools and family alerts.', to: '/login/staff' },
  { icon: <Users size={22} />, title: 'Reception', desc: 'Verify identity documents, enrol biometrics and contact families — without access to medical data.', to: '/login/staff' },
];

const methods = [
  { icon: <IdCard size={22} />, title: 'National ID', desc: 'Instant lookup when the patient’s ID is known.' },
  { icon: <Camera size={22} />, title: 'Face', desc: 'For patients who arrive unresponsive and without documents.' },
  { icon: <Fingerprint size={22} />, title: 'Fingerprint', desc: 'A second biometric route when the face is not usable.' },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-navy px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-skyblue/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
            <HeartPulse size={13} /> Emergency patient identification
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            When a patient can’t speak, their record can.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            LifeLink lets hospital teams identify a registered patient in seconds, see only the
            information their role requires, and reach the family straight away.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-teal-600">
              Register as a patient <ArrowRight size={16} />
            </Link>
            <Link to="/login/staff" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              <ShieldCheck size={16} /> Hospital staff sign-in
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-center text-2xl font-bold text-navy sm:text-3xl">A separate space for every role</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
          Each person signs in to their own portal and only ever receives the data that role is entitled to.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {portals.map((p) => (
            <Link key={p.title} to={p.to}>
              <Card className="group h-full p-6 transition hover:-translate-y-1 hover:shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 transition group-hover:bg-teal group-hover:text-white">{p.icon}</span>
                <h3 className="mt-4 font-bold text-navy">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{p.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-white px-6 py-12 shadow-card sm:px-12">
        <h2 className="text-center text-2xl font-bold text-navy sm:text-3xl">Three ways to identify</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {methods.map((m) => (
            <div key={m.title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-teal">{m.icon}</span>
              <div><h3 className="font-semibold text-navy">{m.title}</h3><p className="mt-0.5 text-sm leading-relaxed text-slate-500">{m.desc}</p></div>
            </div>
          ))}
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500">
          <BellRing size={16} className="text-teal-600" /> Every match can trigger an alert to the patient’s registered family.
        </p>
      </section>
    </div>
  );
}
