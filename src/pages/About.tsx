import { Card, PageHeader } from '../components/ui';
import { POLICIES } from '../lib/permissions';

export default function About() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="About LifeLink" subtitle="Emergency patient identification and family notification." />
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy">The problem</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            An unconscious patient may arrive with no documents. Staff may not know their blood type,
            drug allergies or chronic conditions — and the family may not know it happened. LifeLink
            lets people register before an emergency, so the right information reaches the right
            clinician when every minute matters.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy">One system, four views</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-navy">Patient</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">Owns their record. Edits their own information and contacts, and can see who has accessed it.</p>
            </div>
            {Object.values(POLICIES).map((p) => (
              <div key={p.label} className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-navy">{p.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{p.tagline}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-amber-900">Project status</h2>
          <p className="mt-2 text-sm leading-relaxed text-amber-900">
            LifeLink is a prototype. All patient records are fictional. Face and fingerprint matching
            and SMS delivery are simulated — no biometric data is captured and no message leaves the
            system. It has not been deployed in a hospital and carries no medical or security
            certification.
          </p>
        </Card>
      </div>
    </div>
  );
}
