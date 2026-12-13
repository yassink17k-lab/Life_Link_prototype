/*
# Seed fictional demo data for LifeLink

1. Purpose
- Insert fictional test patients (clearly fake national IDs in 9000 range), their emergency
  contacts, and fictional hospital staff accounts used by the prototype.
- One staff account is intentionally marked `authorized = false` to demonstrate the
  access-denied flow.

2. Data (all fictional)
- 6 patients with varying medical info completeness (some Unknown statuses),
  face/fingerprint enrollment flags.
- Emergency contacts for each patient.
- 3 staff accounts: authorized doctor, authorized nurse, unauthorized receptionist.

3. Security
- No policy changes. Data only. Idempotent via ON CONFLICT on stable natural keys
  (national_id, staff_code). Contacts re-seeded only if their patient has none.
*/

INSERT INTO patients
  (id, full_name, national_id, date_of_birth, gender, phone, address,
   blood_type, blood_type_status, drug_allergies, allergies_status,
   chronic_diseases, chronic_status, medical_notes, verification_status,
   face_enrolled, fingerprint_enrolled)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'Amina Al-Rashid', '900112345', '1985-03-14', 'Female', '+971 50 111 0001', '12 Palm Street, Dubai',
   'O+', 'confirmed', 'Penicillin', 'confirmed', 'Asthma', 'confirmed', 'Carries inhaler at all times.', 'verified', true, true),
  ('22222222-2222-4222-8222-222222222222', 'Yousef Haddad', '900223456', '1972-11-02', 'Male', '+971 50 222 0002', '8 Marina Road, Abu Dhabi',
   'A-', 'confirmed', 'Aspirin, Latex', 'confirmed', 'Type 2 Diabetes, Hypertension', 'confirmed', 'Insulin-dependent since 2015.', 'verified', true, true),
  ('33333333-3333-4333-8333-333333333333', 'Layla Mansour', '900334567', '1998-07-21', 'Female', '+971 50 333 0003', '45 Oasis Avenue, Sharjah',
   'B+', 'unconfirmed', NULL, 'unknown', NULL, 'unknown', 'Registered but has not completed medical review.', 'unverified', true, false),
  ('44444444-4444-4444-8444-444444444444', 'Omar Khalifa', '900445678', '1960-01-30', 'Male', '+971 50 444 0004', '3 Dune Lane, Al Ain',
   NULL, 'unknown', 'Sulfa drugs', 'unconfirmed', 'Heart disease', 'confirmed', 'Pending blood type test.', 'verified', false, true),
  ('55555555-5555-4555-8555-555555555555', 'Sara Nasser', '900556789', '2001-09-09', 'Female', '+971 50 555 0005', '77 Pearl Court, Dubai',
   'AB+', 'confirmed', NULL, 'confirmed', NULL, 'confirmed', 'No known conditions at registration.', 'verified', true, true),
  ('66666666-6666-4666-8666-666666666666', 'Hassan Farouk', '900667890', '1990-05-17', 'Male', '+971 50 666 0006', '21 Falcon Way, Fujairah',
   'O-', 'confirmed', 'Iodine', 'confirmed', 'Epilepsy', 'unconfirmed', 'Seizure history reported by family, not yet confirmed by a physician.', 'unverified', false, false)
ON CONFLICT (national_id) DO NOTHING;

INSERT INTO emergency_contacts (patient_id, full_name, relationship, phone, is_primary)
SELECT p.id, v.full_name, v.relationship, v.phone, v.is_primary
FROM (VALUES
  ('900112345', 'Khalid Al-Rashid', 'Husband', '+971 50 777 1001', true),
  ('900112345', 'Noura Al-Rashid', 'Daughter', '+971 50 777 1002', false),
  ('900223456', 'Mariam Haddad', 'Wife', '+971 50 777 2001', true),
  ('900334567', 'Fatima Mansour', 'Mother', '+971 50 777 3001', true),
  ('900445678', 'Ali Khalifa', 'Son', '+971 50 777 4001', true),
  ('900556789', 'Rana Nasser', 'Sister', '+971 50 777 5001', true),
  ('900667890', 'Zeinab Farouk', 'Wife', '+971 50 777 6001', true)
) AS v(national_id, full_name, relationship, phone, is_primary)
JOIN patients p ON p.national_id = v.national_id
WHERE NOT EXISTS (SELECT 1 FROM emergency_contacts ec WHERE ec.patient_id = p.id);

INSERT INTO hospital_staff (staff_code, full_name, role, authorized, access_level)
VALUES
  ('LL-DOC-2049', 'Dr. Amira Hassan', 'Emergency Physician', true, 'full'),
  ('LL-NUR-1130', 'Nurse Salem Otieno', 'Triage Nurse', true, 'standard'),
  ('LL-REC-0007', 'Rashid Camara', 'Receptionist', false, 'restricted')
ON CONFLICT (staff_code) DO NOTHING;
