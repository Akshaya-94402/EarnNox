import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Plus, Users, CheckCircle2, Wallet, FileText, Star, X,
  IndianRupee, CalendarDays, MapPin, ShieldAlert, Save, Send, MessageSquare,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import {
  formatINR, formatDate, APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS,
  PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS,
  type Job, type JobCategory, type Application, type Payment,
} from '@/lib/types';
import { Spinner, EmptyState, Toast, StatusBadge, type ToastState } from '@/components/ui/Feedback';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: Briefcase },
  { id: 'jobs', label: 'My Jobs', icon: FileText },
  { id: 'applications', label: 'Applications', icon: Users },
  { id: 'payments', label: 'Payments', icon: Wallet },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

export default function ClientDashboard() {
  const { session, profile } = useAuth();
  const [section, setSection] = useState<SectionId>('overview');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPost, setShowPost] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const load = async () => {
    if (!session) return;
    setLoading(true);
    const [j, a, p, c] = await Promise.all([
      supabase.from('jobs').select(`*, job_categories (slug, name)`).eq('client_id', session.user.id).order('created_at', { ascending: false }),
      supabase
        .from('applications')
        .select(`*, jobs!inner (id, title, client_id, status), profiles (full_name), work_submissions (id, work_links, notes, created_at)`)
        .eq('jobs.client_id', session.user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('payments')
        .select(`*, applications (id, jobs (title))`)
        .eq('job_client_id', session.user.id)
        .order('created_at', { ascending: false }),
      supabase.from('job_categories').select('*').order('name'),
    ]);
    setJobs((j.data as unknown as Job[]) ?? []);
    setApplications((a.data as unknown as Application[]) ?? []);
    setPayments((p.data as unknown as Payment[]) ?? []);
    setCategories((c.data as JobCategory[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { (async () => await load())(); /* eslint-disable-line */ }, [session]);

  const stats = useMemo(() => ({
    total: jobs.length,
    active: jobs.filter((j) => j.status === 'approved').length,
    pendingApps: applications.filter((a) => a.status === 'pending').length,
    selected: applications.filter((a) => ['accepted','in_progress','submitted','revision_requested','approved','completed'].includes(a.status)).length,
    completed: applications.filter((a) => a.status === 'completed').length,
    paid: payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0),
  }), [jobs, applications, payments]);

  if (loading) return <Spinner label="Loading your dashboard..." />;

  return (
    <div className="container-app py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="section-title">Client Dashboard</h1>
          <p className="mt-1 text-sm text-navy-500">Welcome back, {profile?.full_name}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowPost(true)}>
          <Plus className="h-4 w-4" /> Post a Job
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
        <StatCard label="Posted jobs" value={stats.total} />
        <StatCard label="Active jobs" value={stats.active} />
        <StatCard label="Pending applications" value={stats.pendingApps} />
        <StatCard label="Selected students" value={stats.selected} />
        <StatCard label="Completed jobs" value={stats.completed} />
        <StatCard label="Total paid" value={formatINR(stats.paid)} accent />
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-navy-100 pb-px">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              section === s.id ? 'border-b-2 border-brand-600 text-brand-700' : 'text-navy-500 hover:text-navy-800'
            }`}
          >
            <s.icon className="h-4 w-4" /> {s.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {section === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-bold text-navy-900">Jobs needing attention</h2>
              <ul className="mt-4 space-y-3">
                {applications.filter((a) => a.status === 'submitted').map((a) => (
                  <li key={a.id} className="rounded-xl bg-brand-50 p-3 text-sm">
                    <p className="font-semibold text-navy-900">{(a.jobs as Job)?.title}</p>
                    <p className="text-xs text-navy-500">Work submitted — review and approve or request revisions.</p>
                  </li>
                ))}
                {applications.filter((a) => a.status === 'pending').map((a) => (
                  <li key={a.id} className="rounded-xl bg-navy-50 p-3 text-sm">
                    <p className="font-semibold text-navy-900">{(a.jobs as Job)?.title}</p>
                    <p className="text-xs text-navy-500">New application from {(a.profiles?.full_name) || 'a student'} — review it.</p>
                  </li>
                ))}
                {applications.filter((a) => a.status === 'submitted').length === 0 &&
                 applications.filter((a) => a.status === 'pending').length === 0 && (
                  <p className="text-sm text-navy-500">Nothing needs attention right now.</p>
                )}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="font-bold text-navy-900">Payment records</h2>
              {payments.length === 0 ? (
                <p className="mt-3 text-sm text-navy-500">No payments recorded yet. Record a payment after approving work.</p>
              ) : (
                <ul className="mt-4 divide-y divide-navy-100">
                  {payments.slice(0, 6).map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <p className="font-semibold text-navy-900">{p.applications?.jobs?.title || 'Job'}</p>
                        <p className="text-xs text-navy-400">{formatINR(p.amount)} · {formatDate(p.created_at)}</p>
                      </div>
                      <StatusBadge label={PAYMENT_STATUS_LABELS[p.status]} colorClass={PAYMENT_STATUS_COLORS[p.status]} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {section === 'jobs' && (
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <EmptyState icon={Briefcase} title="No jobs posted yet" description="Post your first job — you set the budget, deadline, and skills needed." action={<button className="btn-primary btn-sm" onClick={() => setShowPost(true)}>Post a Job</button>} />
            ) : (
              jobs.map((j) => (
                <div key={j.id} className="card flex flex-wrap items-start justify-between gap-4 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-navy-900">{j.title}</h3>
                      <StatusBadge
                        label={j.status === 'approved' ? 'Approved (live)' : j.status === 'pending' ? 'Awaiting admin review' : j.status}
                        colorClass={j.status === 'approved' ? 'bg-accent-100 text-accent-700' : j.status === 'pending' ? 'bg-warning-100 text-warning-700' : j.status === 'rejected' ? 'bg-error-100 text-error-700' : 'bg-navy-100 text-navy-700'}
                      />
                    </div>
                    <p className="mt-1 flex flex-wrap gap-3 text-xs text-navy-400">
                      <span className="inline-flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5" /> {j.fixed_budget ? formatINR(j.fixed_budget) : j.budget_min ? `${formatINR(j.budget_min)}–${formatINR(j.budget_max ?? j.budget_min)}` : '—'}</span>
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {j.deadline ? formatDate(j.deadline) : 'Open'}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {j.work_type}</span>
                    </p>
                    {j.status === 'rejected' && j.admin_note && (
                      <p className="mt-2 rounded-lg bg-error-50 p-2 text-xs text-error-600">Rejected: {j.admin_note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-navy-500">{applications.filter((a) => a.job_id === j.id).length} application(s)</span>
                    {j.status === 'approved' && (
                      <button className="btn-outline btn-sm" onClick={async () => {
                        await supabase.from('jobs').update({ status: 'closed' }).eq('id', j.id);
                        await load();
                      }}>Close</button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {section === 'applications' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <EmptyState icon={Users} title="No applications yet" description="Applications from students will appear here once your approved jobs get traction." />
            ) : (
              applications.map((a) => (
                <ApplicationReviewRow key={a.id} application={a} onChanged={load} onToast={setToast} />
              ))
            )}
          </div>
        )}

        {section === 'payments' && (
          <div className="card p-6">
            <h2 className="font-bold text-navy-900">All payment records</h2>
            {payments.length === 0 ? (
              <p className="mt-3 text-sm text-navy-500">No payments recorded yet.</p>
            ) : (
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="border-b border-navy-100 text-left text-xs uppercase text-navy-400">
                    <th className="pb-2">Job</th><th className="pb-2">Amount</th><th className="pb-2">Status</th><th className="pb-2">Date</th><th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 font-medium text-navy-900">{p.applications?.jobs?.title || '—'}</td>
                      <td className="py-3 font-bold">{formatINR(p.amount)}</td>
                      <td className="py-3"><StatusBadge label={PAYMENT_STATUS_LABELS[p.status]} colorClass={PAYMENT_STATUS_COLORS[p.status]} /></td>
                      <td className="py-3 text-navy-500">{formatDate(p.created_at)}</td>
                      <td className="py-3">
                        {p.status !== 'paid' && (
                          <button
                            className="btn-accent btn-sm"
                            onClick={async () => {
                              await supabase.from('payments').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', p.id);
                              await load();
                            }}
                          >
                            Mark paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-4 text-xs text-navy-400">
              Payment tracking only — actual money transfer happens outside the platform (bank transfer, UPI, etc.).
              Keep your records accurate. Live payment processing will follow Razorpay test-mode configuration.
            </p>
          </div>
        )}
      </div>

      {showPost && (
        <PostJobModal
          categories={categories}
          onClose={() => setShowPost(false)}
          onPosted={() => { setShowPost(false); load(); setToast({ type: 'success', message: 'Job posted! It will be visible after admin review.' }); }}
          onError={(m) => setToast({ type: 'error', message: m })}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`card p-4 ${accent ? 'bg-accent-50 border-accent-200' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{label}</p>
      <p className={`mt-1 text-xl font-extrabold ${accent ? 'text-accent-600' : 'text-navy-900'}`}>{value}</p>
    </div>
  );
}

function ApplicationReviewRow({
  application: a,
  onChanged,
  onToast,
}: {
  application: Application;
  onChanged: () => Promise<void>;
  onToast: (t: ToastState) => void;
}) {
  const [amount, setAmount] = useState(a.agreed_amount?.toString() ?? '');
  const [note, setNote] = useState(a.client_note ?? '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const update = async (fields: Record<string, unknown>) => {
    setBusy(true);
    const { error } = await supabase.from('applications').update(fields).eq('id', a.id);
    setBusy(false);
    if (error) {
      onToast({ type: 'error', message: 'Could not update the application. Please try again.' });
      return;
    }
    await onChanged();
  };

  const recordPayment = async () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      onToast({ type: 'error', message: 'Enter a valid agreed amount in ₹.' });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('payments').insert({
      application_id: a.id,
      amount: amt,
      status: 'pending',
      note: note.trim() || null,
    });
    setBusy(false);
    if (error) {
      onToast({ type: 'error', message: error.message.includes('duplicate')
        ? 'A payment record already exists for this application.'
        : 'Could not record the payment. Please try again.' });
      return;
    }
    onToast({ type: 'success', message: 'Payment record created.' });
    await onChanged();
  };

  const leaveReview = async () => {
    if (!comment.trim()) {
      onToast({ type: 'error', message: 'Write a short comment for your review.' });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('reviews').insert({
      application_id: a.id,
      rating,
      comment: comment.trim(),
    });
    setBusy(false);
    if (error) {
      onToast({ type: 'error', message: error.message.includes('duplicate') ? 'Review already left.' : 'Could not save the review.' });
      return;
    }
    onToast({ type: 'success', message: 'Feedback saved. Thank you!' });
    await onChanged();
  };

  const submissions = a.work_submissions ?? [];

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-navy-900">{(a.jobs as Job)?.title}</h3>
          <p className="text-sm text-navy-500">
            Applicant: <strong>{a.profiles?.full_name || 'Student'}</strong>
            {a.student_profiles?.skills?.length ? ` · Skills: ${a.student_profiles.skills.join(', ')}` : ''}
          </p>
          {a.cover_note && <p className="mt-2 rounded-xl bg-navy-50 p-3 text-sm text-navy-600">"{a.cover_note}"</p>}
        </div>
        <StatusBadge label={APPLICATION_STATUS_LABELS[a.status]} colorClass={APPLICATION_STATUS_COLORS[a.status]} />
      </div>

      {submissions.length > 0 && (
        <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
          <p className="text-xs font-bold uppercase text-navy-400">Submitted work</p>
          <ul className="mt-1.5 space-y-1">
            {submissions.map((w) => (
              <li key={w.id} className="text-sm">
                {w.work_links.map((l, i) => (
                  <a key={i} href={l} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline break-all mr-3">
                    Link {i + 1}
                  </a>
                ))}
                {w.notes && <span className="text-navy-500">— {w.notes}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {a.status === 'revision_requested' && a.client_note && (
        <p className="mt-3 rounded-xl bg-warning-50 p-3 text-sm text-warning-700">Revision requested: {a.client_note}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {a.status === 'pending' && (
          <>
            <button className="btn-primary btn-sm" disabled={busy} onClick={() => update({ status: 'under_review' })}>Mark under review</button>
            <button className="btn-accent btn-sm" disabled={busy} onClick={() => update({ status: 'accepted', agreed_amount: amount ? Number(amount) : null })}>
              <CheckCircle2 className="h-4 w-4" /> Accept student
            </button>
            <button className="btn-danger btn-sm" disabled={busy} onClick={() => update({ status: 'rejected' })}>Reject</button>
          </>
        )}
        {a.status === 'under_review' && (
          <>
            <button className="btn-accent btn-sm" disabled={busy} onClick={() => update({ status: 'accepted', agreed_amount: amount ? Number(amount) : null })}>
              <CheckCircle2 className="h-4 w-4" /> Accept student
            </button>
            <button className="btn-danger btn-sm" disabled={busy} onClick={() => update({ status: 'rejected' })}>Reject</button>
          </>
        )}
        {a.status === 'accepted' && (
          <button className="btn-outline btn-sm" disabled={busy} onClick={() => update({ status: 'in_progress' })}>Mark in progress</button>
        )}
        {a.status === 'submitted' && (
          <>
            <button className="btn-accent btn-sm" disabled={busy} onClick={() => update({ status: 'approved' })}>
              <CheckCircle2 className="h-4 w-4" /> Approve work
            </button>
            <button className="btn-outline btn-sm" disabled={busy} onClick={() => update({ status: 'revision_requested', client_note: note.trim() || 'Please revise the work.' })}>
              <MessageSquare className="h-4 w-4" /> Request revision
            </button>
          </>
        )}
        {a.status === 'approved' && (
          <button className="btn-primary btn-sm" disabled={busy} onClick={() => update({ status: 'completed' })}>Mark completed</button>
        )}
        {a.status === 'completed' && (
          <span className="badge bg-accent-100 text-accent-700"><Star className="h-3.5 w-3.5" /> Job completed</span>
        )}
        {a.status !== 'completed' && a.status !== 'rejected' && (
          <div className="flex w-full flex-wrap items-center gap-2 pt-2 sm:w-auto">
            <input
              className="input w-40"
              placeholder={`Agreed amount (₹)`}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
              inputMode="decimal"
              aria-label="Agreed amount"
            />
            <input
              className="input flex-1 min-w-48"
              placeholder="Note to student (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-label="Note to student"
            />
            {['accepted','in_progress','revision_requested','approved'].includes(a.status) && (
              <button className="btn-secondary btn-sm" disabled={busy} onClick={recordPayment}>
                <Wallet className="h-4 w-4" /> Record payment
              </button>
            )}
          </div>
        )}
      </div>

      {a.status === 'completed' && (
        <div className="mt-4 rounded-xl border border-navy-100 p-4">
          <p className="text-sm font-bold text-navy-900">Leave feedback</p>
          <div className="mt-2 flex items-center gap-1">
            {[1,2,3,4,5].map((r) => (
              <button key={r} onClick={() => setRating(r)} aria-label={`${r} stars`}>
                <Star className={`h-5 w-5 ${r <= rating ? 'fill-warning-500 text-warning-500' : 'text-navy-200'}`} />
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input className="input flex-1" placeholder="How was the work?" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn-outline btn-sm" disabled={busy} onClick={leaveReview}><Send className="h-4 w-4" /> Send</button>
          </div>
        </div>
      )}

      {a.status === 'pending' && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-navy-400">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          Show the agreed amount to the student before they start. No hidden payment conditions.
        </p>
      )}
    </div>
  );
}

function PostJobModal({
  categories,
  onClose,
  onPosted,
  onError,
}: {
  categories: JobCategory[];
  onClose: () => void;
  onPosted: () => void;
  onError: (m: string) => void;
}) {
  const [form, setForm] = useState({
    title: '', description: '', skills: '', budgetMin: '', budgetMax: '', fixed: '',
    duration: '', deadline: '', workType: 'remote' as 'remote' | 'local',
    location: '', minAge: '13', maxWorkers: '1', categoryId: '',
  });
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      onError('Please enter a job title and description.');
      return;
    }
    if (form.workType === 'local') {
      const minAge = Number(form.minAge);
      if (minAge < 18) {
        onError('Local (in-person) jobs require a minimum age of 18. This is a safety rule.');
        return;
      }
    }
    setBusy(true);
    const { error } = await supabase.from('jobs').insert({
      title: form.title.trim(),
      description: form.description.trim(),
      skills_required: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      budget_min: form.budgetMin ? Number(form.budgetMin) : null,
      budget_max: form.budgetMax ? Number(form.budgetMax) : null,
      fixed_budget: form.fixed ? Number(form.fixed) : null,
      duration: form.duration.trim() || null,
      deadline: form.deadline || null,
      work_type: form.workType,
      location: form.workType === 'local' ? form.location.trim() : null,
      min_age: Number(form.minAge) || (form.workType === 'local' ? 18 : 13),
      max_workers: Number(form.maxWorkers) || 1,
      category_id: form.categoryId || null,
      status: 'pending',
    });
    setBusy(false);
    if (error) {
      onError(error.message.includes('local_min_age')
        ? 'Local jobs require minimum age 18.'
        : 'Could not post the job. Please review the fields and try again.');
      return;
    }
    onPosted();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-navy-950/50 p-4 py-10" role="dialog" aria-modal="true">
      <div className="card w-full max-w-xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Post a new job</h2>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5 text-navy-400" /></button>
        </div>
        <p className="mt-1 text-sm text-navy-500">
          You decide the budget. Admins review the job before it becomes visible to students.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="jTitle">Job title</label>
            <input id="jTitle" className="input" value={form.title} onChange={set('title')} placeholder="e.g. Festival poster design for Diwali" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="jDesc">Description</label>
            <textarea id="jDesc" className="input min-h-28" value={form.description} onChange={set('description')} placeholder="Describe the work, deliverables, and expectations..." />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="jSkills">Required skills (comma-separated)</label>
            <input id="jSkills" className="input" value={form.skills} onChange={set('skills')} placeholder="Canva, poster design" />
          </div>
          <div>
            <label className="label" htmlFor="jCat">Category</label>
            <select id="jCat" className="input" value={form.categoryId} onChange={set('categoryId')}>
              <option value="">Select a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="jType">Work type</label>
            <select id="jType" className="input" value={form.workType} onChange={set('workType')}>
              <option value="remote">Remote (online)</option>
              <option value="local">Local (in-person, 18+ only)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="jFixed">Fixed budget (₹)</label>
            <input id="jFixed" className="input" value={form.fixed} onChange={set('fixed')} inputMode="decimal" placeholder="e.g. 500" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label" htmlFor="jMin">Min (₹)</label>
              <input id="jMin" className="input" value={form.budgetMin} onChange={set('budgetMin')} inputMode="decimal" placeholder="300" />
            </div>
            <div>
              <label className="label" htmlFor="jMax">Max (₹)</label>
              <input id="jMax" className="input" value={form.budgetMax} onChange={set('budgetMax')} inputMode="decimal" placeholder="500" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="jDur">Estimated duration</label>
            <input id="jDur" className="input" value={form.duration} onChange={set('duration')} placeholder="e.g. 2 days" />
          </div>
          <div>
            <label className="label" htmlFor="jDeadline">Deadline</label>
            <input id="jDeadline" type="date" className="input" value={form.deadline} onChange={set('deadline')} />
          </div>
          <div>
            <label className="label" htmlFor="jWorkers">Workers needed</label>
            <input id="jWorkers" type="number" min={1} className="input" value={form.maxWorkers} onChange={set('maxWorkers')} />
          </div>
          <div>
            <label className="label" htmlFor="jAge">Minimum age</label>
            <input
              id="jAge" type="number" min={13} max={99}
              className="input"
              value={form.workType === 'local' ? Math.max(18, Number(form.minAge) || 18) : form.minAge}
              onChange={set('minAge')}
              disabled={form.workType === 'local'}
            />
            {form.workType === 'local' && (
              <p className="mt-1 text-xs font-medium text-warning-600">Local jobs are 18+ only (safety rule).</p>
            )}
          </div>
          {form.workType === 'local' && (
            <div className="sm:col-span-2">
              <label className="label" htmlFor="jLoc">Location</label>
              <input id="jLoc" className="input" value={form.location} onChange={set('location')} placeholder="City / area" />
            </div>
          )}
        </div>
        <div className="mt-6 flex gap-3">
          <button className="btn-primary flex-1" onClick={submit} disabled={busy}>
            <Save className="h-4 w-4" /> {busy ? 'Posting...' : 'Submit for review'}
          </button>
          <button className="btn-outline" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
