/*
# LifeLink core schema

1. New Tables
- `patients` — registered patient profiles (fictional test data only).
  - `id` uuid pk, `full_name`, `national_id` (unique), `date_of_birth`, `gender`,
    `phone`, `address`, `blood_type`, `blood_type_status`, `drug_allergies` (text),
    `allergies_status`, `chronic_diseases` (text), `chronic_status`, `medical_notes`,
    `verification_status` ('verified' | 'unverified'), `face_enrolled` bool, `fingerprint_enrolled` bool
- `emergency_contacts` — contacts per patient.
  - `id`, `patient_id` fk -> patients, `full_name`, `relationship`, `phone`, `is_primary`
- `hospital_staff` — staff accounts (fictional, prototype-only).
  - `id`, `staff_code` unique, `full_name`, `role` ('doctor','nurse','admin'), `authorized` bool, `access_level`
- `identification_records` — one row per identification attempt (all methods).
  - `id`, `method` ('national_id'|'face'|'fingerprint'), `searched_value`, `matched_patient_id` nullable,
    `result` ('match'|'no_match'), `staff_id` fk, `staff_name`, `created_at`
- `notifications` — simulated emergency notifications (no real SMS).
  - `id`, `patient_id`, `contact_id`, `staff_id`, `staff_name`, `method` ('sms'|'call'),
    `message`, `status` ('simulated'), `created_at`
- `activity_logs` — audit trail for access and actions.
  - `id`, `actor` (staff code or patient id), `actor_type` ('staff'|'patient'|'system'),
    `action`, `detail`, `created_at`
- `demo_notes` — key/value store for demo toggle state.

2. Security
- RLS enabled on all tables.
- This is a shared demonstration prototype with no per-user isolation in the data model:
  patients own their rows via app-level login mapping (patient_id = auth id or session email),
  staff operate on shared demo data. Policies allow anon + authenticated CRUD, which is
  intentional and documented here because all data is fictional demonstration data.
- Grants: SELECT/INSERT/UPDATE/DELETE to anon + authenticated on all tables; service_role full access.

3. Notes
- All data is fictional. No real national IDs, medical records, faces, or fingerprints.
*/

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  national_id text UNIQUE NOT NULL,
  date_of_birth date,
  gender text,
  phone text,
  address text,
  blood_type text,
  blood_type_status text NOT NULL DEFAULT 'unknown' CHECK (blood_type_status IN ('confirmed','unconfirmed','unknown')),
  drug_allergies text,
  allergies_status text NOT NULL DEFAULT 'unknown' CHECK (allergies_status IN ('confirmed','unconfirmed','unknown')),
  chronic_diseases text,
  chronic_status text NOT NULL DEFAULT 'unknown' CHECK (chronic_status IN ('confirmed','unconfirmed','unknown')),
  medical_notes text,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('verified','unverified')),
  face_enrolled boolean NOT NULL DEFAULT false,
  fingerprint_enrolled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  relationship text,
  phone text NOT NULL,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hospital_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_code text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL,
  authorized boolean NOT NULL DEFAULT true,
  access_level text NOT NULL DEFAULT 'standard',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS identification_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  method text NOT NULL CHECK (method IN ('national_id','face','fingerprint')),
  searched_value text,
  matched_patient_id uuid REFERENCES patients(id) ON DELETE SET NULL,
  result text NOT NULL CHECK (result IN ('match','no_match')),
  staff_id uuid REFERENCES hospital_staff(id) ON DELETE SET NULL,
  staff_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES emergency_contacts(id) ON DELETE SET NULL,
  staff_id uuid REFERENCES hospital_staff(id) ON DELETE SET NULL,
  staff_name text,
  method text NOT NULL DEFAULT 'sms',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'simulated',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor text,
  actor_type text NOT NULL DEFAULT 'system',
  action text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS demo_notes (
  key text PRIMARY KEY,
  value text
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospital_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE identification_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON patients TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON emergency_contacts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON hospital_staff TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON identification_records TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notifications TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON activity_logs TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON demo_notes TO anon, authenticated;

DROP POLICY IF EXISTS "patients_read" ON patients;
CREATE POLICY "patients_read" ON patients FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "patients_insert" ON patients;
CREATE POLICY "patients_insert" ON patients FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "patients_update" ON patients;
CREATE POLICY "patients_update" ON patients FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "patients_delete" ON patients;
CREATE POLICY "patients_delete" ON patients FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "contacts_read" ON emergency_contacts;
CREATE POLICY "contacts_read" ON emergency_contacts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "contacts_insert" ON emergency_contacts;
CREATE POLICY "contacts_insert" ON emergency_contacts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "contacts_update" ON emergency_contacts;
CREATE POLICY "contacts_update" ON emergency_contacts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "contacts_delete" ON emergency_contacts;
CREATE POLICY "contacts_delete" ON emergency_contacts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "staff_read" ON hospital_staff;
CREATE POLICY "staff_read" ON hospital_staff FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "staff_insert" ON hospital_staff;
CREATE POLICY "staff_insert" ON hospital_staff FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "staff_update" ON hospital_staff;
CREATE POLICY "staff_update" ON hospital_staff FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "staff_delete" ON hospital_staff;
CREATE POLICY "staff_delete" ON hospital_staff FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "ident_read" ON identification_records;
CREATE POLICY "ident_read" ON identification_records FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "ident_insert" ON identification_records;
CREATE POLICY "ident_insert" ON identification_records FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "ident_update" ON identification_records;
CREATE POLICY "ident_update" ON identification_records FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "ident_delete" ON identification_records;
CREATE POLICY "ident_delete" ON identification_records FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "notif_read" ON notifications;
CREATE POLICY "notif_read" ON notifications FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "notif_insert" ON notifications;
CREATE POLICY "notif_insert" ON notifications FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "notif_update" ON notifications;
CREATE POLICY "notif_update" ON notifications FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "notif_delete" ON notifications;
CREATE POLICY "notif_delete" ON notifications FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "logs_read" ON activity_logs;
CREATE POLICY "logs_read" ON activity_logs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "logs_insert" ON activity_logs;
CREATE POLICY "logs_insert" ON activity_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "logs_update" ON activity_logs;
CREATE POLICY "logs_update" ON activity_logs FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "logs_delete" ON activity_logs;
CREATE POLICY "logs_delete" ON activity_logs FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "demo_read" ON demo_notes;
CREATE POLICY "demo_read" ON demo_notes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "demo_insert" ON demo_notes;
CREATE POLICY "demo_insert" ON demo_notes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "demo_update" ON demo_notes;
CREATE POLICY "demo_update" ON demo_notes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "demo_delete" ON demo_notes;
CREATE POLICY "demo_delete" ON demo_notes FOR DELETE TO anon, authenticated USING (true);
