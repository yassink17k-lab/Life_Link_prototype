import { useEffect, useState } from 'react';
import { Phone, Trash2, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import { usePatient } from '../../lib/session';
import type { EmergencyContact } from '../../lib/types';
import { Alert, Card, EmptyState, PageHeader, PrimaryButton, inputClass } from '../../components/ui';

export default function Contacts() {
  const me = usePatient();
  const [list, setList] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [rel, setRel] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const refresh = () => api.listContacts(me.id).then(setList).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.')).finally(() => setLoading(false));
  useEffect(() => { refresh(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.id]);

  async function add() {
    setError(null);
    if (!/^[+\d][\d\s-]{6,}$/.test(phone.trim())) { setError('Enter a valid phone number.'); return; }
    try {
      await api.addContact({ patient_id: me.id, full_name: name.trim(), relationship: rel.trim() || 'Relative', phone: phone.trim(), is_primary: list.length === 0 });
      setName(''); setRel(''); setPhone('');
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not add the contact.'); }
  }

  async function remove(id: string) {
    try { await api.deleteContact(id); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not remove.'); }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Emergency contacts" subtitle="People the hospital will contact if you cannot." />
      {error && <Alert kind="error">{error}</Alert>}
      <Card className="p-6">
        {loading ? <p className="text-sm text-slate-400">Loading…</p> : list.length === 0 ? (
          <EmptyState icon={<Phone size={28} />} title="No contacts yet">Add at least one person to notify.</EmptyState>
        ) : (
          <ul className="space-y-2">
            {list.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-navy">{c.full_name}{c.is_primary && <span className="ml-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase text-teal">Primary</span>}</p>
                  <p className="text-xs text-slate-500">{c.relationship} · {c.phone}</p>
                </div>
                <button onClick={() => remove(c.id)} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-500" aria-label={`Remove ${c.full_name}`}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="p-6">
        <h2 className="mb-3 font-bold text-navy">Add a contact</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputClass} placeholder="Relationship" value={rel} onChange={(e) => setRel(e.target.value)} />
          <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <PrimaryButton className="mt-3" onClick={add} disabled={!name.trim() || !phone.trim()}><UserPlus size={15} /> Add contact</PrimaryButton>
      </Card>
    </div>
  );
}
