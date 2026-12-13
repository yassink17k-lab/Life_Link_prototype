import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  Camera, Fingerprint, HeartPulse, LayoutDashboard, Phone, ScrollText, Search, UserRound, Eye,
} from 'lucide-react';
import Layout from './components/Layout';
import PortalShell, { type NavItem } from './components/PortalShell';
import { RequirePatient, RequireStaff } from './components/Guards';
import { SessionProvider } from './context/SessionContext';
import { POLICIES } from './lib/permissions';
import { usePatient, useStaff } from './lib/session';
import About from './pages/About';
import Home from './pages/Home';
import Login from './pages/Login';
import PatientLogin from './pages/PatientLogin';
import PatientRegister from './pages/PatientRegister';
import Privacy from './pages/Privacy';
import StaffLogin from './pages/StaffLogin';
import PatientOverview from './pages/patient/Overview';
import PatientHealth from './pages/patient/Health';
import PatientContacts from './pages/patient/Contacts';
import PatientAccessLog from './pages/patient/AccessLog';
import Find from './pages/staff/Find';
import Scan from './pages/staff/Scan';
import PatientPage from './pages/staff/PatientPage';
import History from './pages/staff/History';
import DoctorDashboard from './pages/doctor/Dashboard';
import NurseDashboard from './pages/nurse/Dashboard';
import ReceptionDashboard from './pages/reception/Dashboard';

const ic = 16;

function PatientShell() {
  const me = usePatient();
  const nav: NavItem[] = [
    { to: '/patient', label: 'Overview', icon: <UserRound size={ic} />, end: true },
    { to: '/patient/health', label: 'My health', icon: <HeartPulse size={ic} /> },
    { to: '/patient/contacts', label: 'Emergency contacts', icon: <Phone size={ic} /> },
    { to: '/patient/access-log', label: 'Who accessed my record', icon: <Eye size={ic} /> },
  ];
  return <PortalShell portalLabel="Patient" chipClass="bg-teal-50 text-teal-700" userName={me.full_name} userMeta={`ID ${me.national_id}`} nav={nav} />;
}

const chips = {
  doctor: 'bg-navy text-white',
  nurse: 'bg-teal-700 text-white',
  receptionist: 'bg-sky-700 text-white',
} as const;

function StaffShell() {
  const { staff, role, policy } = useStaff();
  const b = policy.base;
  const nav: NavItem[] = [
    { to: b, label: 'Dashboard', icon: <LayoutDashboard size={ic} />, end: true },
    { to: `${b}/find`, label: 'Find patient', icon: <Search size={ic} /> },
    ...(policy.biometricSearch
      ? [
          { to: `${b}/scan/face`, label: 'Face scan', icon: <Camera size={ic} /> },
          { to: `${b}/scan/fingerprint`, label: 'Fingerprint', icon: <Fingerprint size={ic} /> },
        ]
      : []),
    { to: `${b}/history`, label: policy.viewFullAudit ? 'Access history' : 'My activity', icon: <ScrollText size={ic} /> },
  ];
  return <PortalShell portalLabel={policy.label} chipClass={chips[role]} userName={staff.full_name} userMeta={staff.role} nav={nav} />;
}

/** Routes shared by every staff portal; role-specific pages are added by the caller. */
const common = (
  <>
    <Route path="find" element={<Find />} />
    <Route path="patients/:id" element={<PatientPage />} />
    <Route path="history" element={<History />} />
  </>
);

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/register" element={<PatientRegister />} />
            <Route path="/login" element={<Login />} />
            <Route path="/login/patient" element={<PatientLogin />} />
            <Route path="/login/staff" element={<StaffLogin />} />
          </Route>

          <Route element={<RequirePatient />}>
            <Route path="/patient" element={<PatientShell />}>
              <Route index element={<PatientOverview />} />
              <Route path="health" element={<PatientHealth />} />
              <Route path="contacts" element={<PatientContacts />} />
              <Route path="access-log" element={<PatientAccessLog />} />
            </Route>
          </Route>

          <Route element={<RequireStaff role="doctor" />}>
            <Route path={POLICIES.doctor.base} element={<StaffShell />}>
              <Route index element={<DoctorDashboard />} />
              <Route path="scan/face" element={<Scan kind="face" />} />
              <Route path="scan/fingerprint" element={<Scan kind="fingerprint" />} />
              {common}
            </Route>
          </Route>

          <Route element={<RequireStaff role="nurse" />}>
            <Route path={POLICIES.nurse.base} element={<StaffShell />}>
              <Route index element={<NurseDashboard />} />
              <Route path="scan/face" element={<Scan kind="face" />} />
              <Route path="scan/fingerprint" element={<Scan kind="fingerprint" />} />
              {common}
            </Route>
          </Route>

          <Route element={<RequireStaff role="receptionist" />}>
            <Route path={POLICIES.receptionist.base} element={<StaffShell />}>
              <Route index element={<ReceptionDashboard />} />
              {common}
            </Route>
          </Route>

          <Route path="/hospital/*" element={<Navigate to="/login/staff" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
