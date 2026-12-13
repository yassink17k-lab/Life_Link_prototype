# LifeLink — Emergency Patient Identification

Hospital teams identify a registered patient who cannot speak, see only the data their role
allows, and alert the patient's family. React + TypeScript, Vite, Tailwind, Supabase.

## Run

```bash
npm install
npm run dev
```

`.env` already points at your Supabase project (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

Database: the two original migrations plus `20261213000000_reception_account.sql` (one UPDATE + one INSERT —
makes the reception account work and adds a deactivated nurse). Nothing is deleted or reset.

## Portals

| Portal | Path | Sees | Can do |
| --- | --- | --- | --- |
| Patient | `/patient` | Own record, who accessed it | Edit own info and contacts (changes stay Unconfirmed) |
| Physician | `/doctor` | Identity, contact, medical | Identify, review/confirm medical info, alert family, full audit |
| Nurse | `/nurse` | Identity, medical (no phone/address) | Identify by ID/face/fingerprint, alert family |
| Reception | `/reception` | Identity, contact (no medical) | Search by ID, verify identity, enrol biometrics, alert family |

## Sign in (fictional data)

Staff access codes: `LL-DOC-2049` (physician), `LL-NUR-1130` (nurse), `LL-REC-0007` (reception),
`LL-NUR-0412` (deactivated account).
Patients sign in with a National ID: `900112345`, `900223456`, `900334567`, `900445678`, `900556789`, `900667890`.
Role limits are applied by the app; there are no passwords. Fine for a prototype with fictional data.

## Prototype limits

Face/fingerprint matching and SMS delivery are simulated.
