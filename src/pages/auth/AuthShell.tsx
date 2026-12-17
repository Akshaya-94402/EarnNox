import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/Logo';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="bg-hero">
      <div className="container-app flex max-w-lg flex-col py-12">
        <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-navy-500 hover:text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-10 w-10" />
            <div>
              <h1 className="text-xl font-bold text-navy-950">{title}</h1>
              <p className="text-sm text-navy-500">{subtitle}</p>
            </div>
          </div>
          {children}
          {footer && <div className="mt-5 text-center text-sm text-navy-500">{footer}</div>}
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-navy-400">
          <ShieldCheck className="h-3.5 w-3.5 text-accent-500" />
          Your data is protected. EarnNox never guarantees jobs or earnings.
        </p>
      </div>
    </div>
  );
}

export function FieldError({ error }: { error: string | null }) {
  if (!error) return null;
  return <p className="mt-1 text-xs font-medium text-error-600">{error}</p>;
}

export function useFormField<T>(initial: T) {
  const [value, setValue] = useState<T>(initial);
  return { value, setValue };
}

export function validateEmailPassword(email: string, password: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

