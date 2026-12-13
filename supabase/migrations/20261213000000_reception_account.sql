/*
# Reception account

- Makes the receptionist account (LL-REC-0007) a working, authorized account with its own restricted portal.
- Adds one deactivated nurse account so the "account deactivated" sign-in path can be shown.

Non-destructive: one UPDATE and one INSERT (skipped if it already exists). No policies or grants change.
*/

UPDATE hospital_staff
SET authorized = true, access_level = 'restricted'
WHERE staff_code = 'LL-REC-0007';

INSERT INTO hospital_staff (staff_code, full_name, role, authorized, access_level)
VALUES ('LL-NUR-0412', 'Nurse Huda Said', 'Ward Nurse', false, 'standard')
ON CONFLICT (staff_code) DO NOTHING;
