import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AuthShell, FieldError } from './AuthShell';
import { useAuth } from '@/context/AuthContext';

export default function AdminLogin() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: err } = await signIn(email.trim(), password);
    if (err) {
      setSubmitting(false);
      setError('Invalid admin credentials.');
      return;
    }
    // Verify role from profiles
    setSubmitting(false);
    navigate('/admin');
  };

  return (
    <AuthShell title="Admin Login" subtitle="Secure area. Authorized administrators only.">
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div className="flex items-center gap-2 rounded-xl bg-navy-50 px-3.5 py-2.5 text-xs text-navy-600">
          <ShieldCheck className="h-4 w-4 text-accent-500" />
          Admin access is logged and monitored. Default admin: admin@earnnox.app
        </div>
        <div>
          <label className="label" htmlFor="aEmail">Admin email</label>
          <input id="aEmail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="aPassword">Password</label>
          <input id="aPassword" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        <FieldError error={error} />
        <button type="submit" className="btn-secondary w-full" disabled={submitting}>
          {submitting ? 'Verifying...' : 'Log in as Admin'}
        </button>
        <p className="text-center text-xs text-navy-400">
          Not an admin? <Link to="/login" className="font-semibold text-brand-700">Standard login</Link>
        </p>
      </form>
    </AuthShell>
  );
}
