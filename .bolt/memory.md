# Project memory

## Product intent & audience

- LifeLink: science-fair prototype of a unified patient identification system for hospital staff; National ID search + simulated face/fingerprint recognition against one fictional patient database.
- Two audiences: patients (register, manage medical info/emergency contacts, view verification status) and hospital staff (dashboard, identification, records, emergency notification simulation, access history).
- Must demonstrate full workflow: Registration → Identity Verification → Secure Storage → Identification → Medical Info Display → Emergency Notification.
- Honesty framing is core: clearly label features as implemented / simulated / hardware-dependent / future work; no real biometrics, no real notifications, no certification or deployment claims.

## Brand personality & voice

- Professional, clinical-trustworthy, presentation-ready for judges.
- Transparent tone: simulated features explicitly labeled; clear success/error/no-match messaging everywhere.
- Degraded states are handled gracefully: friendly amber setup/explanation banners instead of crashes or blank screens.

## Visual design & UX direction

- Hospital dashboard is the flagship demo page: stat cards, bar + donut charts, recent searches/notifications, quick access to all three ID methods.
- Face & fingerprint interfaces use scanning animations; each offers toggle between "enrolled profile" and "unknown person" to demo both match and no-match outcomes.
- Patient record page uses three visually distinct statuses (Confirmed / Unconfirmed / Unknown) plus a blood-transfusion warning notice; includes face recognition. Unverified records use silhouette placeholder with "unverified" badge; fingerprint uses SVG icon, no biometric data.
- When data sources are unavailable, pages keep full layout/navigation and show explanatory notices instead of error states.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript, Tailwind CSS, lucide-react icons; no extra UI/icon packages; `@/` path alias for imports.
- Backend is **Bolt Database** (user-corrected; not Supabase branding) with 7 tables; seeded demo data (6 patients, 7 emergency contacts, 3 staff accounts). Env vars read by app are `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (Bolt-provisioned, locked `.env` values).
- Tables: patients, emergency_contacts, hospital_staff, identification_records, notifications, activity_logs, demo_notes.
- App guards every DB read/write with a connection check and renders setup/explanation UI when connection values are absent, instead of crashing.
- Connection-loss diagnosis (confirmed): workspace restart lost `.env`; the database itself stayed linked and healthy — write test (activity log insert) and read test (all 7 tables, records intact) passed. Recovery path: database icon → verify Tables tab → reload page to re-provision locked `.env` (Advanced → Restart, or ask Bolt chat to re-provision env vars as fallback). No code changes needed; banner auto-clears when values return.
- No mock data substitution: user requires live DB verification before claiming success; login/search/dashboard end-to-end confirmation pending `.env` restore.
- Seeded 6 fictional patients (IDs 900112345–900667890), including one with Unknown statuses and one with no biometric enrollment to cover all demo scenarios.
- Staff accounts `LL-DOC-2049`, `LL-NUR-1130`, `LL-REC-0007` (intentionally unauthorized to demo access-denied flow; unauthorized attempts logged).
- All three ID methods resolve to the same unified patient record structure (method, match result, verification status, timestamp, staff account).
- Separate portals per role: /patient, /doctor, /nurse, /reception (permissions in src/lib/permissions.ts). Testing page and home workflow section were removed on purpose; do not re-add demo/testing/workflow UI.
- Emergency notifications are simulations only (success message + history + activity log, no real SMS).
- National IDs are fictional 9-digit test data entered at registration.

## Open questions & assumptions

- End-to-end verification (login, patient search, dashboards against live DB) still pending until Bolt re-provisions `.env`; cannot be confirmed from app code alone.
- Face matching assumed not technically supported in-browser beyond a simulated demo; revisit if a viable local face-matching approach is added (still consent-based fictional profiles only).
- No real hardware integration for fingerprints; actual sensor ID would be future work.