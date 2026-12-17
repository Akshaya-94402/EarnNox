import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthShell, FieldError, validateEmailPassword } from './AuthShell';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldError(null);
    const v = validateEmailPassword(email, password);
    if (v) { setFieldError(v); return; }
    setSubmitting(true);
    const { error: err } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (err) { setError(err); return; }
    // Read the user's role straight from their profile metadata claim
    const { data: profRow } = await supabase
      .from('profiles')
      .select('user_role')
      .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
      .maybeSingle();
    const roleHome = profRow?.user_role === 'admin' ? '/admin' : profRow?.user_role === 'client' ? '/client' : '/student';
    navigate(location.state?.from?.startsWith('/') && !location.state.from.startsWith('/login') ? location.state.from : roleHome);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your student or client account."
      footer={
        <>
          New to EarnNox?{' '}
          <Link to="/register/student" className="font-semibold text-brand-700">Join as a Student</Link>
          {' '}·{' '}
          <Link to="/register/client" className="font-semibold text-brand-700">Register as Client</Link>
        </>
      }
    >
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="loginEmail">Email</label>
          <input id="loginEmail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="loginPassword">Password</label>
          <input id="loginPassword" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        <FieldError error={fieldError} />
        <FieldError error={error} />
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  );
}
