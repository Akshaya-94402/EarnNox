import { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Loader2, Search } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

export interface ToastState {
  type: ToastType;
  message: string;
}

const ICONS: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES: Record<ToastType, string> = {
  success: 'border-accent-300 bg-accent-50 text-accent-700',
  error: 'border-error-500/30 bg-error-50 text-error-700',
  info: 'border-navy-200 bg-navy-50 text-navy-800',
};

export function Toast({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const Icon = ICONS[toast.type];
  return (
    <div className="fixed inset-x-0 bottom-6 z-[100] flex justify-center px-4" role="status" aria-live="polite">
      <div
        className={`flex max-w-md items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-card ${STYLES[toast.type]}`}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{toast.message}</span>
        <button onClick={onClose} aria-label="Dismiss" className="ml-2 opacity-60 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-navy-500">
      <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Search;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-14 text-center">
      <div className="rounded-2xl bg-brand-50 p-3">
        <Icon className="h-7 w-7 text-brand-600" />
      </div>
      <h3 className="mt-2 text-lg font-bold text-navy-900">{title}</h3>
      <p className="max-w-sm text-sm text-navy-500">{description}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function StatusBadge({ label, colorClass }: { label: string; colorClass: string }) {
  return <span className={`badge ${colorClass}`}>{label}</span>;
}
