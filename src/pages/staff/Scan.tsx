import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Fingerprint, RefreshCw, UserX } from 'lucide-react';
import { api } from '../../lib/api';
import { useStaff } from '../../lib/session';
import { Alert, Card, PageHeader, PrimaryButton, SecondaryButton, inputClass } from '../../components/ui';

type Phase = 'idle' | 'scanning' | 'none';

export default function Scan({ kind }: { kind: 'face' | 'fingerprint' }) {
  const { staff, policy } = useStaff();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [source, setSource] = useState('0');
  const [camera, setCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFace = kind === 'face';

  useEffect(() => {
    api.listEnrolledIds(kind).then(setEnrolled).catch((e) => setError(e instanceof Error ? e.message : 'Failed to load.'));
    return stop;
  }, [kind]);

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamera(false);
  }

  async function start() {
    setError(null);
    setPhase('scanning');
    if (isFace) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        streamRef.current = stream;
        setCamera(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        /* no camera: scanner frame only */
      }
    }
    await new Promise((r) => setTimeout(r, 3000));
    stop();
    const idx = Number(source);
    const patientId = source === 'none' ? null : enrolled[idx] ?? null;
    try {
      if (patientId) {
        navigate(`${policy.base}/patients/${patientId}?via=${kind}`);
        return;
      }
      await api.recordIdentification(kind, isFace ? 'Face scan' : 'Fingerprint scan', null, staff);
      setPhase('none');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Identification failed.');
      setPhase('idle');
    }
  }

  const scanning = phase === 'scanning';
  const Icon = isFace ? Camera : Fingerprint;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={isFace ? 'Face identification' : 'Fingerprint identification'}
        subtitle={isFace ? 'Position the patient’s face in the frame, then start the scan.' : 'Place the patient’s finger on the reader, then start the scan.'}
      />
      {error && <Alert kind="error">{error}</Alert>}
      <Card className="overflow-hidden">
        <div className="relative flex h-72 items-center justify-center bg-navy">
          {isFace && <video ref={videoRef} muted playsInline className={`h-full w-full object-cover ${camera ? 'opacity-90' : 'hidden'}`} />}
          {!camera && (
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-teal/40 text-teal">
              {scanning && <span className="absolute inset-0 rounded-full border-2 border-teal animate-pulse-ring" />}
              <Icon size={56} strokeWidth={1.4} />
            </div>
          )}
          {scanning && <div className="absolute left-1/2 h-0.5 w-[80%] -translate-x-1/2 bg-teal shadow-[0_0_12px_#2CBFAE] animate-scanline" />}
        </div>
        <div className="space-y-4 p-5">
          {phase === 'none' && (
            <Alert kind="warning">
              <span className="flex items-center gap-1.5 font-semibold"><UserX size={15} /> No match</span>
              This person is not enrolled. Try again, or search by National ID.
            </Alert>
          )}
          <div className="flex gap-3">
            <PrimaryButton className="flex-1" onClick={start} disabled={scanning}>{scanning ? 'Scanning…' : 'Start scan'}</PrimaryButton>
            {phase === 'none' && <SecondaryButton onClick={() => setPhase('idle')}><RefreshCw size={15} /> Reset</SecondaryButton>}
          </div>
          <details className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
            <summary className="cursor-pointer font-semibold text-slate-600">Scanner input (no sensor attached)</summary>
            <p className="mt-2">This workstation has no biometric hardware, so choose which enrolled profile the scanner should read.</p>
            <select className={`${inputClass} mt-2`} value={source} onChange={(e) => setSource(e.target.value)} disabled={scanning}>
              {enrolled.map((_, i) => <option key={i} value={String(i)}>Enrolled profile {i + 1}</option>)}
              <option value="none">Unregistered person</option>
            </select>
          </details>
        </div>
      </Card>
    </div>
  );
}
