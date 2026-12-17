import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flag, ShieldAlert, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Job } from '@/lib/types';
import { AuthShell } from './auth/AuthShell';
import { Toast, type ToastState } from '@/components/ui/Feedback';

export default function ReportJob() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState('');
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('jobs')
        .select('id, title')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .range(0, 99);
      setJobs((data as Job[]) ?? []);
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobId || !reason.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from('job_reports').insert({
      job_id: jobId,
      reason: reason.trim(),
      details: details.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      setToast({ type: 'error', message: 'Could not submit the report. Please try again.' });
      return;
    }
    setToast({ type: 'success', message: 'Report received. Our moderation team will review it shortly.' });
    setJobId('');
    setReason('');
    setDetails('');
  };

  return (
    <AuthShell title="Report a Job" subtitle="Help keep EarnNox safe. Every report goes to our moderation team.">
      {!session ? (
        <div className="mt-6 rounded-2xl bg-warning-50 p-4 text-sm text-warning-700">
          <p className="flex items-start gap-2 font-semibold">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Please log in to submit a report.
          </p>
          <p className="mt-2">
            Logging in helps us follow up and act faster.{' '}
            <Link to="/login" state={{ from: '/report' }} className="font-bold underline">Log in</Link> or{' '}
            <Link to="/register/student" className="font-bold underline">create a free account</Link>.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="rJob">Which job?</label>
            <select id="rJob" className="input" value={jobId} onChange={(e) => setJobId(e.target.value)} required>
              <option value="">Select a job to report</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="rReason">Reason</label>
            <select id="rReason" className="input" value={reason} onChange={(e) => setReason(e.target.value)} required>
              <option value="">Select a reason</option>
              <option value="Asks students for money or a fee">Asks students for money or a fee</option>
              <option value="Fake or misleading job">Fake or misleading job</option>
              <option value="Spam or phishing">Spam or phishing</option>
              <option value="Academic cheating">Academic cheating</option>
              <option value="Asks for personal data or documents">Asks for personal data or documents</option>
              <option value="Unsafe or prohibited work">Unsafe or prohibited work</option>
              <option value="Inappropriate content">Inappropriate content</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="rDetails">Details (optional)</label>
            <textarea id="rDetails" className="input min-h-24" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Tell us what happened..." />
          </div>
          <button type="submit" className="btn-danger w-full" disabled={submitting || !jobId || !reason.trim()}>
            <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit report'}
          </button>
        </form>
      )}
      <div className="mt-5 rounded-2xl bg-navy-50 p-4 text-xs text-navy-500">
        <p className="flex items-start gap-1.5">
          <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
          Never pay any fee to apply for a job, and never share identity documents, bank OTPs, or passwords.
          For anything urgent, also use the Contact Us page.
        </p>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </AuthShell>
  );
}
