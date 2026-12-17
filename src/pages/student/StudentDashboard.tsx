import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Briefcase, FileCheck, Wallet, Crown, Bell, Plus, X,
  CalendarDays, ShieldCheck, IndianRupee, TrendingUp, Clock, Save,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import {
  formatINR, formatDate, trialDaysLeft, APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_COLORS, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS,
  type Application, type Payment, type Notification, type StudentProfile,
} from '@/lib/types';
import { Spinner, EmptyState, Toast, StatusBadge, type ToastState } from '@/components/ui/Feedback';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'applications', label: 'My Applications', icon: FileCheck },
  { id: 'earnings', label: 'My Earnings', icon: Wallet },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

export default function StudentDashboard() {
  const { session, profile, refreshProfile } = useAuth();
  const [section, setSection] = useState<SectionId>('overview');
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const [sp, apps, pays, nots] = await Promise.all([
        supabase.from('student_profiles').select('*').eq('user_id', session.user.id).maybeSingle(),
        supabase
          .from('applications')
          .select(`*, jobs (id, title, status, work_type),
             work_submissions (id, application_id, work_links, notes, created_at)`)
          .eq('student_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('payments')
          .select(`*, applications (id, jobs (title))`)
          .eq('student_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);
      if (sp.data) setStudentProfile(sp.data as StudentProfile);
      setApplications((apps.data as unknown as Application[]) ?? []);
      setPayments((pays.data as unknown as Payment[]) ?? []);
      setNotifications((nots.data as Notification[]) ?? []);
      setLoading(false);
    })();
  }, [session]);

  const stats = useMemo(() => {
    const approvedPayments = payments.filter((p) => p.status === 'paid');
    const pendingPayments = payments.filter((p) => p.status === 'pending' || p.status === 'processing');
    return {
      applied: applications.length,
      accepted: applications.filter((a) => ['accepted', 'in_progress', 'submitted', 'revision_requested', 'approved'].includes(a.status)).length,
      completed: applications.filter((a) => a.status === 'completed').length,
      pendingAmount: pendingPayments.reduce((s, p) => s + Number(p.amount), 0),
      earned: approvedPayments.reduce((s, p) => s + Number(p.amount), 0),
    };
  }, [applications, payments]);

  const profileCompletion = useMemo(() => {
    if (!studentProfile || !profile) return 0;
    let pct = 0;
    if (profile.full_name) pct += 20;
    if (profile.phone) pct += 10;
    if (profile.date_of_birth) pct += 10;
    if (studentProfile.bio) pct += 20;
    if (studentProfile.education) pct += 10;
    if (studentProfile.skills.length) pct += 20;
    if (studentProfile.portfolio_urls.length) pct += 10;
    return pct;
  }, [studentProfile, profile]);

  const daysLeft = trialDaysLeft(profile?.trial_ends_at);

  if (loading) return <Spinner label="Loading your dashboard..." />;

  return (
    <div className="container-app py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="section-title">Welcome, {profile?.full_name?.split(' ')[0] || 'Student'}</h1>
          <p className="mt-1 text-sm text-navy-500">
            {daysLeft > 0
              ? `Free trial: ${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining (ends ${formatDate(profile?.trial_ends_at)})`
              : 'Your free trial has ended. Your basic account stays fully usable.'}
          </p>
        </div>
        <div className="flex gap-2">
          {!profile?.is_premium && (
            <Link to="/premium" className="btn-outline btn-sm"><Crown className="h-4 w-4 text-warning-500" /> Premium</Link>
          )}
          <Link to="/jobs" className="btn-primary btn-sm"><Plus className="h-4 w-4" /> Find Jobs</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Applied jobs" value={stats.applied} />
        <StatCard label="Accepted" value={stats.accepted} />
        <StatCard label="Completed" value={stats.completed} />
        <StatCard label="Pending payments" value={formatINR(stats.pendingAmount)} />
        <StatCard label="Approved earnings" value={formatINR(stats.earned)} accent />
      </div>

      {daysLeft === 0 && !profile?.is_premium && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-3 border-brand-200 bg-brand-50 p-4">
          <p className="text-sm text-brand-800">
            Your 5-day free trial has ended. Premium adds advanced filters, priority support, and more —
            your basic account keeps working either way.
          </p>
          <Link to="/premium" className="btn-primary btn-sm">See Premium plans</Link>
        </div>
      )}

      {/* Tabs */}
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
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6">
                <h2 className="font-bold text-navy-900">Recent applications</h2>
                {applications.length === 0 ? (
                  <p className="mt-3 text-sm text-navy-500">No applications yet. <Link to="/jobs" className="font-semibold text-brand-700">Browse jobs</Link> to get started.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-navy-100">
                    {applications.slice(0, 5).map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div>
                          <p className="text-sm font-semibold text-navy-900">{a.jobs?.title}</p>
                          <p className="text-xs text-navy-400">Applied {formatDate(a.created_at)}</p>
                        </div>
                        <StatusBadge label={APPLICATION_STATUS_LABELS[a.status]} colorClass={APPLICATION_STATUS_COLORS[a.status]} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="card p-6">
                <h2 className="font-bold text-navy-900">Payment history</h2>
                {payments.length === 0 ? (
                  <p className="mt-3 text-sm text-navy-500">No payment records yet. Payments appear here after a client approves your work.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-navy-100">
                    {payments.map((p) => (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div>
                          <p className="text-sm font-semibold text-navy-900">{p.applications?.jobs?.title || 'Job payment'}</p>
                          <p className="text-xs text-navy-400">{formatINR(p.amount)} · {formatDate(p.created_at)}</p>
                        </div>
                        <StatusBadge label={PAYMENT_STATUS_LABELS[p.status]} colorClass={PAYMENT_STATUS_COLORS[p.status]} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="space-y-6">
              <div className="card p-6">
                <h2 className="flex items-center gap-2 font-bold text-navy-900"><Bell className="h-4 w-4 text-brand-600" /> Notifications</h2>
                {notifications.length === 0 ? (
                  <p className="mt-3 text-sm text-navy-500">Nothing yet.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {notifications.map((n) => (
                      <li key={n.id} className={`rounded-xl p-3 text-sm ${n.is_read ? 'bg-navy-50' : 'bg-brand-50'}`}>
                        <p className="font-semibold text-navy-900">{n.title}</p>
                        <p className="mt-0.5 text-xs text-navy-500">{n.body}</p>
                        <p className="mt-1 text-[11px] text-navy-400">{formatDate(n.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="card p-6">
                <h2 className="font-bold text-navy-900">Profile completion</h2>
                <div className="mt-3 h-2.5 rounded-full bg-navy-100">
                  <div className="h-2.5 rounded-full bg-accent-500 transition-all" style={{ width: `${profileCompletion}%` }} />
                </div>
                <p className="mt-2 text-sm font-semibold text-navy-700">{profileCompletion}% complete</p>
                <button className="btn-outline btn-sm mt-3" onClick={() => setSection('profile')}>Complete profile</button>
              </div>
            </div>
          </div>
        )}

        {section === 'profile' && (
          <ProfileSection
            profile={studentProfile}
            onSaved={(p) => { setStudentProfile(p); refreshProfile(); setToast({ type: 'success', message: 'Profile saved.' }); }}
            onError={(m) => setToast({ type: 'error', message: m })}
          />
        )}

        {section === 'applications' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <EmptyState icon={FileCheck} title="No applications yet" description="Browse approved jobs and apply with your existing skills." action={<Link to="/jobs" className="btn-primary btn-sm">Browse jobs</Link>} />
            ) : (
              applications.map((a) => (
                <ApplicationRow key={a.id} application={a} onToast={setToast} />
              ))
            )}
          </div>
        )}

        {section === 'earnings' && (
          <div className="card p-6">
            <h2 className="font-bold text-navy-900">Earnings &amp; payments</h2>
            {payments.length === 0 ? (
              <p className="mt-3 text-sm text-navy-500">No payment records yet.</p>
            ) : (
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="border-b border-navy-100 text-left text-xs uppercase text-navy-400">
                    <th className="pb-2">Job</th><th className="pb-2">Amount</th><th className="pb-2">Status</th><th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 font-medium text-navy-900">{p.applications?.jobs?.title || '—'}</td>
                      <td className="py-3 font-bold text-accent-600">{formatINR(p.amount)}</td>
                      <td className="py-3"><StatusBadge label={PAYMENT_STATUS_LABELS[p.status]} colorClass={PAYMENT_STATUS_COLORS[p.status]} /></td>
                      <td className="py-3 text-navy-500">{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-4 text-xs text-navy-400">
              Approved earnings are recorded when the client marks a payment as paid. EarnNox never guarantees jobs or earnings.
            </p>
          </div>
        )}
      </div>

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

function ApplicationRow({
  application: a,
  onToast,
}: {
  application: Application;
  onToast: (t: ToastState) => void;
}) {
  const [showSubmit, setShowSubmit] = useState(false);
  const [links, setLinks] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);

  const canSubmit = ['accepted', 'in_progress', 'revision_requested'].includes(a.status);

  const submitWork = async () => {
    if (!links.trim()) {
      onToast({ type: 'error', message: 'Add at least one work link (e.g. a Google Drive or Canva link).' });
      return;
    }
    setSending(true);
    const { error } = await supabase.from('work_submissions').insert({
      application_id: a.id,
      work_links: links.split('\n').map((l) => l.trim()).filter(Boolean),
      notes: notes.trim() || null,
    });
    setSending(false);
    if (error) {
      onToast({ type: 'error', message: 'Could not submit work. Please try again.' });
      return;
    }
    setShowSubmit(false);
    setLinks('');
    setNotes('');
    onToast({ type: 'success', message: 'Work submitted! The client will review it.' });
    window.location.reload();
  };

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-navy-900">{a.jobs?.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-navy-400">
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Applied {formatDate(a.created_at)}</span>
            {a.agreed_amount !== null && (
              <span className="inline-flex items-center gap-1 font-semibold text-accent-600">
                <IndianRupee className="h-3.5 w-3.5" /> Agreed: {formatINR(a.agreed_amount)}
              </span>
            )}
          </p>
        </div>
        <StatusBadge label={APPLICATION_STATUS_LABELS[a.status]} colorClass={APPLICATION_STATUS_COLORS[a.status]} />
      </div>

      {a.client_note && (
        <p className="mt-3 rounded-xl bg-navy-50 p-3 text-sm text-navy-600">
          <strong>Client note:</strong> {a.client_note}
        </p>
      )}

      {a.work_submissions && a.work_submissions.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase text-navy-400">Your submissions</p>
          <ul className="mt-1.5 space-y-1.5">
            {a.work_submissions.map((w) => (
              <li key={w.id} className="text-sm text-navy-600">
                {w.work_links.map((l, i) => (
                  <a key={i} href={l} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline break-all">
                    {l}
                  </a>
                ))}
                {w.notes && <span className="ml-2 text-navy-400">— {w.notes}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {canSubmit && (
        <div className="mt-4">
          {showSubmit ? (
            <div className="rounded-xl border border-navy-100 p-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-navy-900">Submit your work</h4>
                <button onClick={() => setShowSubmit(false)} aria-label="Close"><X className="h-4 w-4 text-navy-400" /></button>
              </div>
              <label className="label mt-3" htmlFor={`links-${a.id}`}>Work links (one per line)</label>
              <textarea id={`links-${a.id}`} className="input min-h-20" value={links} onChange={(e) => setLinks(e.target.value)} placeholder="https://drive.google.com/...&#10;https://canva.com/..." />
              <label className="label mt-3" htmlFor={`notes-${a.id}`}>Notes (optional)</label>
              <textarea id={`notes-${a.id}`} className="input min-h-16" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <button className="btn-primary btn-sm mt-3" onClick={submitWork} disabled={sending}>
                <Save className="h-4 w-4" /> {sending ? 'Submitting...' : 'Submit work'}
              </button>
            </div>
          ) : (
            <button className="btn-primary btn-sm" onClick={() => setShowSubmit(true)}>
              <Clock className="h-4 w-4" /> Submit work
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ProfileSection({
  profile,
  onSaved,
  onError,
}: {
  profile: StudentProfile | null;
  onSaved: (p: StudentProfile) => void;
  onError: (m: string) => void;
}) {
  const { session } = useAuth();
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [education, setEducation] = useState(profile?.education ?? '');
  const [skills, setSkills] = useState((profile?.skills ?? []).join(', '));
  const [portfolio, setPortfolio] = useState((profile?.portfolio_urls ?? []).join('\n'));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!session) return;
    setSaving(true);
    const { data, error } = await supabase
      .from('student_profiles')
      .update({
        bio: bio.trim() || null,
        education: education.trim() || null,
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        portfolio_urls: portfolio.split('\n').map((s) => s.trim()).filter(Boolean),
      })
      .eq('user_id', session.user.id)
      .select()
      .maybeSingle();
    setSaving(false);
    if (error || !data) {
      onError('Could not save your profile. Please try again.');
      return;
    }
    onSaved(data as StudentProfile);
  };

  return (
    <div className="card max-w-2xl p-6">
      <h2 className="flex items-center gap-2 font-bold text-navy-900"><ShieldCheck className="h-4 w-4 text-accent-500" /> My student profile</h2>
      <p className="mt-1 text-sm text-navy-500">Use the skills you already have. Courses are never required.</p>
      <div className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="bio">Bio</label>
          <textarea id="bio" className="input min-h-20" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell clients about yourself..." />
        </div>
        <div>
          <label className="label" htmlFor="edu">Education</label>
          <input id="edu" className="input" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="e.g. Completed 10th class, 2025" />
        </div>
        <div>
          <label className="label" htmlFor="skills">Existing skills (comma-separated)</label>
          <input id="skills" className="input" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Canva design, content writing, tutoring..." />
        </div>
        <div>
          <label className="label" htmlFor="portfolio">Portfolio links (one per line)</label>
          <textarea id="portfolio" className="input min-h-20" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="https://..." />
          <p className="mt-1 text-xs text-navy-400">Paste links to your sample work (Drive, Behance, YouTube, etc.).</p>
        </div>
        <button className="btn-primary" onClick={save} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </div>
  );
}
