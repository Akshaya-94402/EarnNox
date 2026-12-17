import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { AuthShell, FieldError, validateEmailPassword } from './AuthShell';
import { useAuth } from '@/context/AuthContext';
import { computeAge } from '@/lib/types';

export default function StudentRegister() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '', dateOfBirth: '',
    guardianName: '', guardianPhone: '', guardianConsent: false,
  });
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const age = useMemo(() => computeAge(form.dateOfBirth || null), [form.dateOfBirth]);
  const isMinor = age !== null && age < 18;

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldError(null);

    const pwError = validateEmailPassword(form.email, form.password);
    if (pwError) { setFieldError(pwError); return; }
    if (!form.fullName.trim()) { setFieldError('Please enter your full name.'); return; }
    if (!form.dateOfBirth) { setFieldError('Please enter your date of birth for age verification.'); return; }
    if (!form.phone.trim()) { setFieldError('Please enter your phone number.'); return; }

    if (age !== null && age < 18 && (!form.guardianName.trim() || !form.guardianPhone.trim() || !form.guardianConsent)) {
      setFieldError('Guardian consent is required for students under 18. Please complete the guardian section.');
      return;
    }
    if (!consentChecked) { setFieldError('Please accept the Terms and Privacy Policy.'); return; }

    setSubmitting(true);
    const { error: err } = await signUp({
      email: form.email.trim(),
      password: form.password,
      role: 'student',
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      dateOfBirth: form.dateOfBirth,
      guardianName: isMinor ? form.guardianName.trim() : '',
      guardianPhone: isMinor ? form.guardianPhone.trim() : '',
      guardianConsent: isMinor && form.guardianConsent,
    });
    setSubmitting(false);
    if (err) { setError(err); return; }
    navigate('/student', { state: { welcome: true } });
  };

  return (
    <AuthShell
      title="Student Registration"
      subtitle="Start your 5-day free trial right after signing up."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-700">Log in</Link></>}
    >
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="fullName">Full name</label>
          <input id="fullName" className="input" value={form.fullName} onChange={set('fullName')} required autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={form.email} onChange={set('email')} required autoComplete="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" className="input" value={form.phone} onChange={set('phone')} required autoComplete="tel" placeholder="+91..." />
          </div>
          <div>
            <label className="label" htmlFor="dob">Date of birth</label>
            <input id="dob" type="date" className="input" value={form.dateOfBirth} onChange={set('dateOfBirth')} required max={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" value={form.password} onChange={set('password')} required autoComplete="new-password" minLength={6} />
          <p className="mt-1 text-xs text-navy-400">At least 6 characters.</p>
        </div>

        {isMinor && (
          <div className="rounded-2xl border border-warning-500/30 bg-warning-50 p-4">
            <p className="flex items-start gap-2 text-sm font-semibold text-warning-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Guardian consent required (under 18)
            </p>
            <p className="mt-1.5 text-xs text-warning-700">
              Minors may only access age-appropriate remote creative and educational tasks.
              Local in-person jobs stay restricted to adults 18+.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="gName">Guardian name</label>
                <input id="gName" className="input" value={form.guardianName} onChange={set('guardianName')} />
              </div>
              <div>
                <label className="label" htmlFor="gPhone">Guardian phone</label>
                <input id="gPhone" type="tel" className="input" value={form.guardianPhone} onChange={set('guardianPhone')} />
              </div>
            </div>
            <label className="mt-3 flex items-start gap-2 text-xs font-medium text-warning-700">
              <input
                type="checkbox"
                checked={form.guardianConsent}
                onChange={(e) => setForm((f) => ({ ...f, guardianConsent: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-warning-500"
              />
              My parent or guardian permits me to use EarnNox for safe, remote, age-appropriate work and agrees to the platform rules.
            </label>
          </div>
        )}

        {age !== null && age >= 18 && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-accent-600">
            <CheckCircle2 className="h-4 w-4" /> Age verified: 18+. You may also see local jobs.
          </p>
        )}

        <label className="flex items-start gap-2 text-xs text-navy-600">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-navy-300"
          />
          I agree to the <Link to="/terms" className="font-semibold text-brand-700">Terms &amp; Conditions</Link> and{' '}
          <Link to="/privacy" className="font-semibold text-brand-700">Privacy Policy</Link>. I understand EarnNox
          never guarantees jobs or earnings.
        </label>

        <FieldError error={fieldError} />
        <FieldError error={error} />

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create student account'}
        </button>
      </form>
    </AuthShell>
  );
}
