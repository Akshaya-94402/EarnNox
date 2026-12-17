import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell, FieldError, validateEmailPassword } from './AuthShell';
import { useAuth } from '@/context/AuthContext';

export default function ClientRegister() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '',
    organizationName: '', isBusiness: false,
  });
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldError(null);
    const pwError = validateEmailPassword(form.email, form.password);
    if (pwError) { setFieldError(pwError); return; }
    if (!form.fullName.trim()) { setFieldError('Please enter your full name.'); return; }
    if (!consentChecked) { setFieldError('Please accept the Terms and Privacy Policy.'); return; }

    setSubmitting(true);
    const { error: err } = await signUp({
      email: form.email.trim(),
      password: form.password,
      role: 'client',
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      dateOfBirth: '',
      organizationName: form.organizationName.trim(),
    });
    setSubmitting(false);
    if (err) { setError(err); return; }
    navigate('/client', { state: { welcome: true } });
  };

  return (
    <AuthShell
      title="Client Registration"
      subtitle="Post jobs, choose your budget, and hire skilled students."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-700">Log in</Link></>}
    >
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="cName">Full name</label>
          <input id="cName" className="input" value={form.fullName} onChange={set('fullName')} required autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="cEmail">Email</label>
          <input id="cEmail" type="email" className="input" value={form.email} onChange={set('email')} required autoComplete="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cPhone">Phone number</label>
            <input id="cPhone" type="tel" className="input" value={form.phone} onChange={set('phone')} required autoComplete="tel" placeholder="+91..." />
          </div>
          <div>
            <label className="label" htmlFor="cOrg">Business name (optional)</label>
            <input id="cOrg" className="input" value={form.organizationName} onChange={set('organizationName')} placeholder="Individual or business name" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="cPassword">Password</label>
          <input id="cPassword" type="password" className="input" value={form.password} onChange={set('password')} required autoComplete="new-password" minLength={6} />
        </div>
        <label className="flex items-center gap-2 text-xs text-navy-600">
          <input
            type="checkbox"
            checked={form.isBusiness}
            onChange={(e) => setForm((f) => ({ ...f, isBusiness: e.target.checked }))}
            className="h-4 w-4 rounded border-navy-300"
          />
          I am registering as a business (not an individual)
        </label>
        <label className="flex items-start gap-2 text-xs text-navy-600">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-navy-300"
          />
          I agree to the <Link to="/terms" className="font-semibold text-brand-700">Terms &amp; Conditions</Link> and{' '}
          <Link to="/privacy" className="font-semibold text-brand-700">Privacy Policy</Link>. I understand job
          postings are reviewed by admins before going live.
        </label>

        <FieldError error={fieldError} />
        <FieldError error={error} />

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create client account'}
        </button>
      </form>
    </AuthShell>
  );
}
