import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  IndianRupee, Calendar, MapPin, Users, Clock, ShieldAlert, Flag,
  Briefcase, BadgeCheck, ArrowLeft, Send,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatINR, formatDate, computeAge, type Job } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Spinner, Toast, type ToastState } from '@/components/ui/Feedback';

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const age = computeAge(profile?.date_of_birth);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('jobs')
        .select(`*, job_categories (slug, name, icon),
           client_profiles!jobs_client_id_fkey (organization_name, is_business, verification_status),
           profiles!jobs_client_id_fkey (full_name)`)
        .eq('id', id!)
        .maybeSingle();
      setJob((data as unknown as Job) ?? null);
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!session || profile?.user_role !== 'student' || !id) return;
    (async () => {
      const { data } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', id)
        .eq('student_id', session.user.id)
        .maybeSingle();
      setAlreadyApplied(!!data);
    })();
  }, [session, profile, id]);

  const blocked = age !== null && (job?.work_type === 'local' ? age < 18 : age < job!.min_age);

  const apply = async () => {
    if (!session) {
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }
    setApplying(true);
    const { error } = await supabase.from('applications').insert({
      job_id: id!,
      cover_note: coverNote.trim() || null,
    });
    setApplying(false);
    if (error) {
      setToast({ type: 'error', message: error.message.includes('duplicate')
        ? 'You have already applied to this job.'
        : 'Could not submit your application. Please try again.' });
      return;
    }
    setAlreadyApplied(true);
    setShowApply(false);
    setToast({ type: 'success', message: 'Application submitted! The client has been notified.' });
  };

  const report = async () => {
    if (!session) {
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }
    if (!reportReason.trim()) return;
    const { error } = await supabase.from('job_reports').insert({
      job_id: id!,
      reason: reportReason.trim(),
    });
    setShowReport(false);
    setReportReason('');
    if (error) {
      setToast({ type: 'error', message: 'Could not submit the report. Please try again.' });
    } else {
      setToast({ type: 'success', message: 'Report received. Our moderation team will review this job.' });
    }
  };

  if (loading) return <Spinner label="Loading job..." />;
  if (!job || job.status !== 'approved') {
    return (
      <div className="container-app py-16 text-center">
        <Briefcase className="mx-auto h-10 w-10 text-navy-300" />
        <h1 className="mt-4 text-xl font-bold">Job not found</h1>
        <p className="mt-1 text-navy-500">This job may have been removed or is awaiting moderation.</p>
        <Link to="/jobs" className="btn-primary mt-5">Browse jobs</Link>
      </div>
    );
  }

  const budget = job.fixed_budget !== null
    ? formatINR(job.fixed_budget)
    : job.budget_min !== null && job.budget_max !== null
      ? `${formatINR(job.budget_min)} – ${formatINR(job.budget_max)}`
      : job.budget_min !== null ? `${formatINR(job.budget_min)}+` : 'As discussed';

  return (
    <div className="container-app max-w-4xl py-10">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-500 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <div className="card mt-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${job.work_type === 'remote' ? 'bg-accent-100 text-accent-700' : 'bg-warning-100 text-warning-700'}`}>
                {job.work_type === 'remote' ? 'Remote' : 'Local'}
              </span>
              {job.job_categories && (
                <span className="badge bg-brand-50 text-brand-700">{job.job_categories.name}</span>
              )}
              {job.is_featured && <span className="badge bg-warning-100 text-warning-700">Featured</span>}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-navy-950 sm:text-3xl">{job.title}</h1>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Budget</p>
            <p className="text-2xl font-extrabold text-accent-600">{budget}</p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-navy-50 p-4 sm:grid-cols-4">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 text-brand-600" />
            <div><dt className="text-[11px] font-semibold uppercase text-navy-400">Duration</dt><dd className="text-sm font-medium">{job.duration || 'Flexible'}</dd></div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="mt-0.5 h-4 w-4 text-brand-600" />
            <div><dt className="text-[11px] font-semibold uppercase text-navy-400">Deadline</dt><dd className="text-sm font-medium">{job.deadline ? formatDate(job.deadline) : 'Open'}</dd></div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 text-brand-600" />
            <div><dt className="text-[11px] font-semibold uppercase text-navy-400">Location</dt><dd className="text-sm font-medium">{job.work_type === 'remote' ? 'Remote' : job.location || 'On location'}</dd></div>
          </div>
          <div className="flex items-start gap-2">
            <Users className="mt-0.5 h-4 w-4 text-brand-600" />
            <div><dt className="text-[11px] font-semibold uppercase text-navy-400">Workers needed</dt><dd className="text-sm font-medium">{job.max_workers}</dd></div>
          </div>
        </dl>

        <div className="mt-6">
          <h2 className="font-bold text-navy-900">Job description</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-navy-600">{job.description}</p>
        </div>

        <div className="mt-6">
          <h2 className="font-bold text-navy-900">Required skills</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {job.skills_required.length ? job.skills_required.map((s) => (
              <span key={s} className="badge bg-navy-50 text-navy-700">{s}</span>
            )) : <p className="text-sm text-navy-500">No specific skills listed.</p>}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-navy-100 p-4">
          <h2 className="flex items-center gap-2 font-bold text-navy-900">
            <Briefcase className="h-4 w-4 text-brand-600" /> About the employer
          </h2>
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-navy-700">
            {job.client_profiles?.organization_name || job.profiles?.full_name || 'Verified client'}
            {job.client_profiles?.verification_status === 'verified' && (
              <span className="badge bg-accent-100 text-accent-700"><BadgeCheck className="h-3 w-3" /> Verified</span>
            )}
          </p>
          <p className="mt-1 text-xs text-navy-400">Age eligibility: {job.min_age}+</p>
        </div>

        {blocked && (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-warning-50 p-4 text-sm text-warning-700">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              {job.work_type === 'local'
                ? 'This is an in-person local job. For your safety, local jobs are only available to adults aged 18 and above (or permitted supervised activities with guardian approval).'
                : `This job requires age ${job.min_age}+. Your profile age does not meet this requirement.`}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {profile?.user_role === 'student' ? (
            alreadyApplied ? (
              <span className="badge bg-accent-100 px-4 py-2 text-sm text-accent-700">Application submitted</span>
            ) : blocked ? (
              <button className="btn-primary" disabled>You cannot apply to this job</button>
            ) : (
              <button className="btn-primary" onClick={() => setShowApply(true)}>
                <Send className="h-4 w-4" /> Apply Now
              </button>
            )
          ) : !session ? (
            <button className="btn-primary" onClick={() => setShowApply(true)}>Apply Now</button>
          ) : null}
          <button className="btn-outline" onClick={() => setShowReport(true)}>
            <Flag className="h-4 w-4" /> Report this job
          </button>
        </div>

        <p className="mt-4 text-xs text-navy-400">
          Budgets are set by clients and are illustrative only. EarnNox never guarantees jobs or earnings.
          The agreed amount is always shown before you accept a job — no hidden payment conditions.
        </p>
      </div>

      {/* Apply modal */}
      {showApply && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/50 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-bold">Apply for {job.title}</h2>
            <p className="mt-1 text-sm text-navy-500">
              Budget: <strong>{budget}</strong>. The client decides the payment; you will see the agreed amount if accepted.
            </p>
            <label className="label mt-4" htmlFor="cover">Short message (optional)</label>
            <textarea
              id="cover"
              className="input min-h-24"
              placeholder="Tell the client why you fit this job..."
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
            />
            <div className="mt-5 flex gap-3">
              <button className="btn-primary flex-1" onClick={apply} disabled={applying}>
                {applying ? 'Submitting...' : 'Submit application'}
              </button>
              <button className="btn-outline" onClick={() => setShowApply(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Report modal */}
      {showReport && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/50 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-bold">Report this job</h2>
            <p className="mt-1 text-sm text-navy-500">
              Report fake, unsafe, or suspicious jobs. Our team reviews every report.
            </p>
            <label className="label mt-4" htmlFor="reason">Why are you reporting this job?</label>
            <textarea
              id="reason"
              className="input min-h-24"
              placeholder="e.g. Asks for money, suspicious payment request, inappropriate content..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <div className="mt-5 flex gap-3">
              <button className="btn-danger flex-1" onClick={report}>Submit report</button>
              <button className="btn-outline" onClick={() => setShowReport(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
