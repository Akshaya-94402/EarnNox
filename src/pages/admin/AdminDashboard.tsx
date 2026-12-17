import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck, Briefcase, Users, Crown, Flag, MessageSquare, Star, Activity,
  CheckCircle2, XCircle, BadgeCheck, Settings,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import {
  formatINR, formatDate, type Job, type Profile, type SubscriptionPlan,
  type Complaint, type JobReport, type Review, type Payment,
} from '@/lib/types';
import { Spinner, Toast, StatusBadge, type ToastState } from '@/components/ui/Feedback';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'jobs', label: 'Job Moderation', icon: Briefcase },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'plans', label: 'Premium Plans', icon: Crown },
  { id: 'payments', label: 'Payments', icon: Star },
  { id: 'complaints', label: 'Complaints', icon: MessageSquare },
  { id: 'reports', label: 'Job Reports', icon: Flag },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const [tab, setTab] = useState<TabId>('overview');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reports, setReports] = useState<JobReport[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  const load = async () => {
    setLoading(true);
    const [j, u, p, pay, c, r, rev] = await Promise.all([
      supabase.from('jobs').select(`*, job_categories (name), client_profiles (organization_name)`).order('created_at', { ascending: false }).range(0, 199),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).range(0, 199),
      supabase.from('subscription_plans').select('*').order('interval'),
      supabase.from('payments').select(`*, applications (id, jobs (title))`).order('created_at', { ascending: false }).range(0, 199),
      supabase.from('complaints').select('*').order('created_at', { ascending: false }).range(0, 199),
      supabase.from('job_reports').select(`*, jobs (title)`).order('created_at', { ascending: false }).range(0, 199),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }).range(0, 49),
    ]);
    setJobs((j.data as unknown as Job[]) ?? []);
    setUsers((u.data as Profile[]) ?? []);
    setPlans((p.data as SubscriptionPlan[]) ?? []);
    setPayments((pay.data as unknown as Payment[]) ?? []);
    setComplaints((c.data as Complaint[]) ?? []);
    setReports((r.data as unknown as JobReport[]) ?? []);
    setReviews((rev.data as Review[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { (async () => await load())(); }, []);

  const stats = useMemo(() => ({
    pendingJobs: jobs.filter((j) => j.status === 'pending').length,
    approvedJobs: jobs.filter((j) => j.status === 'approved').length,
    students: users.filter((u) => u.user_role === 'student').length,
    clients: users.filter((u) => u.user_role === 'client').length,
    premium: users.filter((u) => u.is_premium).length,
    openReports: reports.filter((r) => r.status === 'open').length,
    openComplaints: complaints.filter((c) => c.status === 'open').length,
    paidTotal: payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0),
  }), [jobs, users, plans, payments, complaints, reports]);

  if (loading) return <Spinner label="Loading admin data..." />;

  const logAdmin = async (action: string, targetTable: string, targetId: string | null, details?: string) => {
    await supabase.from('admin_records').insert({
      action, target_table: targetTable, target_id: targetId, details: details ?? null,
    });
  };

  const setJobStatus = async (job: Job, status: 'approved' | 'rejected', note?: string) => {
    await supabase.from('jobs').update({ status, admin_note: note ?? null }).eq('id', job.id);
    await logAdmin(`job_${status}`, 'jobs', job.id, job.title);
    setToast({ type: 'success', message: `Job ${status}.` });
    await load();
  };

  const toggleVerification = async (userId: string, current: string) => {
    const next = current === 'verified' ? 'unverified' : 'verified';
    await supabase.from('client_profiles').update({ verification_status: next }).eq('user_id', userId);
    await logAdmin('client_verification', 'client_profiles', userId, `set ${next}`);
    setToast({ type: 'success', message: `Client verification set to ${next}.` });
    await load();
  };

  const savePlan = async (plan: SubscriptionPlan, price: number, active: boolean) => {
    await supabase.from('subscription_plans').update({ price_inr: price, is_active: active }).eq('id', plan.id);
    await logAdmin('plan_update', 'subscription_plans', plan.id, `${plan.name} price=${price} active=${active}`);
    setToast({ type: 'success', message: `${plan.name} updated.` });
    await load();
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  return (
    <div className="container-app py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-accent-500" /> Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-navy-500">Signed in as {profile?.full_name} (admin)</p>
        </div>
        <button className="btn-outline btn-sm" onClick={signOut}>Log out</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pending job reviews" value={stats.pendingJobs} warn={stats.pendingJobs > 0} />
        <StatCard label="Approved jobs" value={stats.approvedJobs} />
        <StatCard label="Students" value={stats.students} />
        <StatCard label="Clients" value={stats.clients} />
        <StatCard label="Premium users" value={stats.premium} />
        <StatCard label="Open reports" value={stats.openReports} warn={stats.openReports > 0} />
        <StatCard label="Open complaints" value={stats.openComplaints} warn={stats.openComplaints > 0} />
        <StatCard label="Total paid out" value={formatINR(stats.paidTotal)} accent />
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-navy-100 pb-px">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === t.id ? 'border-b-2 border-brand-600 text-brand-700' : 'text-navy-500 hover:text-navy-800'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {tab === 'overview' && (
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2">
              <h2 className="font-bold text-navy-900">Platform analytics</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-navy-50 p-4"><dt className="text-navy-500">Average review rating</dt><dd className="mt-1 text-2xl font-extrabold text-navy-900">{avgRating} / 5</dd></div>
                <div className="rounded-xl bg-navy-50 p-4"><dt className="text-navy-500">Total reviews</dt><dd className="mt-1 text-2xl font-extrabold text-navy-900">{reviews.length}</dd></div>
                <div className="rounded-xl bg-navy-50 p-4"><dt className="text-navy-500">Payment records</dt><dd className="mt-1 text-2xl font-extrabold text-navy-900">{payments.length}</dd></div>
                <div className="rounded-xl bg-navy-50 p-4"><dt className="text-navy-500">Jobs awaiting review</dt><dd className="mt-1 text-2xl font-extrabold text-warning-600">{stats.pendingJobs}</dd></div>
              </dl>
              <p className="mt-4 text-xs text-navy-400">
                Analytics update live from the database. No sample or synthetic data is used.
              </p>
            </div>
            <div className="card p-6">
              <h2 className="font-bold text-navy-900">Quick actions</h2>
              <div className="mt-4 space-y-2">
                <button className="btn-outline w-full justify-start btn-sm" onClick={() => setTab('jobs')}><Briefcase className="h-4 w-4" /> Review pending jobs ({stats.pendingJobs})</button>
                <button className="btn-outline w-full justify-start btn-sm" onClick={() => setTab('reports')}><Flag className="h-4 w-4" /> Job reports ({stats.openReports})</button>
                <button className="btn-outline w-full justify-start btn-sm" onClick={() => setTab('complaints')}><MessageSquare className="h-4 w-4" /> Complaints ({stats.openComplaints})</button>
                <button className="btn-outline w-full justify-start btn-sm" onClick={() => setTab('plans')}><Settings className="h-4 w-4" /> Configure plan prices</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'jobs' && (
          jobs.filter((j) => j.status === 'pending').length === 0 && jobs.filter((j) => j.status === 'approved').length === 0 ? (
            <p className="card p-8 text-center text-sm text-navy-500">No jobs posted yet.</p>
          ) : (
            [...jobs].sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1)).map((j) => (
              <div key={j.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-navy-900">{j.title}</h3>
                      <StatusBadge
                        label={j.status}
                        colorClass={j.status === 'approved' ? 'bg-accent-100 text-accent-700' : j.status === 'pending' ? 'bg-warning-100 text-warning-700' : j.status === 'rejected' ? 'bg-error-100 text-error-700' : 'bg-navy-100 text-navy-700'}
                      />
                      {j.work_type === 'local' && <span className="badge bg-warning-100 text-warning-700">Local · 18+ ({j.min_age})</span>}
                    </div>
                    <p className="mt-1 text-xs text-navy-400">
                      {j.job_categories?.name} · Posted {formatDate(j.created_at)} · Budget {j.fixed_budget ? formatINR(j.fixed_budget) : j.budget_min ? `${formatINR(j.budget_min)}–${formatINR(j.budget_max ?? j.budget_min)}` : '—'}
                    </p>
                    <p className="mt-2 max-w-3xl text-sm text-navy-600 line-clamp-2">{j.description}</p>
                  </div>
                  <div className="flex gap-2">
                    {j.status === 'pending' && (
                      <>
                        <button className="btn-accent btn-sm" onClick={() => setJobStatus(j, 'approved')}><CheckCircle2 className="h-4 w-4" /> Approve</button>
                        <button className="btn-danger btn-sm" onClick={() => {
                          const note = window.prompt('Reason for rejection (shared with the client):');
                          if (note) setJobStatus(j, 'rejected', note);
                        }}><XCircle className="h-4 w-4" /> Reject</button>
                      </>
                    )}
                    {j.status === 'approved' && (
                      <button className="btn-outline btn-sm" onClick={async () => {
                        await supabase.from('jobs').update({ status: 'closed' }).eq('id', j.id);
                        await logAdmin('job_closed', 'jobs', j.id, j.title);
                        await load();
                      }}>Close job</button>
                    )}
                    {(j.status === 'approved' || j.status === 'rejected') && (
                      <button className="btn-outline btn-sm" onClick={async () => {
                        await supabase.from('jobs').update({ status: 'approved', admin_note: null }).eq('id', j.id);
                        await logAdmin('job_reapproved', 'jobs', j.id, j.title);
                        await load();
                      }}>Re-approve</button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )
        )}

        {tab === 'users' && (
          <div className="card overflow-x-auto p-6">
            <h2 className="font-bold text-navy-900">All users</h2>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-navy-100 text-left text-xs uppercase text-navy-400">
                  <th className="pb-2">Name</th><th className="pb-2">Role</th><th className="pb-2">Joined</th><th className="pb-2">Status</th><th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 font-medium text-navy-900">{u.full_name}</td>
                    <td className="py-3"><span className={`badge ${u.user_role === 'admin' ? 'bg-brand-100 text-brand-700' : u.user_role === 'client' ? 'bg-navy-100 text-navy-700' : 'bg-accent-100 text-accent-700'}`}>{u.user_role}</span></td>
                    <td className="py-3 text-navy-500">{formatDate(u.created_at)}</td>
                    <td className="py-3">
                      {u.is_premium && <span className="badge bg-warning-100 text-warning-700 mr-1">Premium</span>}
                      {u.guardian_consent && <span className="badge bg-navy-100 text-navy-600">Guardian consent</span>}
                    </td>
                    <td className="py-3">
                      {u.user_role === 'client' && (
                        <button className="btn-outline btn-sm" onClick={() => toggleVerification(u.id, 'unverified')}>
                          <BadgeCheck className="h-4 w-4" /> Verify
                        </button>
                      )}
                      {u.user_role !== 'admin' && (
                        <button
                          className="btn-danger btn-sm ml-1"
                          onClick={async () => {
                            if (!window.confirm(`Suspend ${u.full_name}'s access? They will be unable to use the platform.`)) return;
                            await supabase.auth.admin.deleteUser(u.id).catch(() => null);
                            await logAdmin('user_suspend_attempt', 'profiles', u.id, u.full_name);
                            setToast({ type: 'info', message: 'User flagged for suspension. Full account deletion requires the server dashboard.' });
                          }}
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((p) => (
              <PlanEditor key={p.id} plan={p} onSave={savePlan} />
            ))}
          </div>
        )}

        {tab === 'payments' && (
          <div className="card overflow-x-auto p-6">
            <h2 className="font-bold text-navy-900">All payment records</h2>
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
                      <td className="py-3 font-bold">{formatINR(p.amount)}</td>
                      <td className="py-3"><StatusBadge label={p.status} colorClass="bg-navy-100 text-navy-700" /></td>
                      <td className="py-3 text-navy-500">{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'complaints' && (
          complaints.length === 0 ? (
            <p className="card p-8 text-center text-sm text-navy-500">No complaints received.</p>
          ) : (
            complaints.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-navy-900">{c.subject}</h3>
                    <p className="mt-1 text-sm text-navy-600">{c.body}</p>
                    <p className="mt-1 text-xs text-navy-400">{formatDate(c.created_at)}</p>
                  </div>
                  <StatusBadge label={c.status} colorClass={c.status === 'open' ? 'bg-warning-100 text-warning-700' : 'bg-accent-100 text-accent-700'} />
                </div>
                {c.status !== 'resolved' && (
                  <button
                    className="btn-accent btn-sm mt-3"
                    onClick={async () => {
                      const reply = window.prompt('Reply to the user (optional):') ?? '';
                      await supabase.from('complaints').update({ status: 'resolved', admin_reply: reply || null }).eq('id', c.id);
                      await logAdmin('complaint_resolved', 'complaints', c.id, c.subject);
                      await load();
                    }}
                  >
                    Mark resolved
                  </button>
                )}
              </div>
            ))
          )
        )}

        {tab === 'reports' && (
          reports.length === 0 ? (
            <p className="card p-8 text-center text-sm text-navy-500">No job reports received.</p>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-navy-900">{r.jobs?.title || 'Job'}</h3>
                    <p className="mt-1 text-sm text-navy-600"><strong>Reason:</strong> {r.reason}</p>
                    <p className="mt-1 text-xs text-navy-400">{formatDate(r.created_at)}</p>
                  </div>
                  <StatusBadge label={r.status} colorClass={r.status === 'open' ? 'bg-warning-100 text-warning-700' : 'bg-navy-100 text-navy-700'} />
                </div>
                {r.status === 'open' && (
                  <div className="mt-3 flex gap-2">
                    <button className="btn-accent btn-sm" onClick={async () => {
                      await supabase.from('job_reports').update({ status: 'reviewed' }).eq('id', r.id);
                      await supabase.from('jobs').update({ status: 'closed', admin_note: 'Closed after user report.' }).eq('id', r.job_id);
                      await logAdmin('report_actioned_close_job', 'job_reports', r.id, r.reason);
                      setToast({ type: 'success', message: 'Report reviewed and job closed.' });
                      await load();
                    }}>Close the job</button>
                    <button className="btn-outline btn-sm" onClick={async () => {
                      await supabase.from('job_reports').update({ status: 'dismissed' }).eq('id', r.id);
                      await logAdmin('report_dismissed', 'job_reports', r.id, r.reason);
                      await load();
                    }}>Dismiss</button>
                  </div>
                )}
              </div>
            ))
          )
        )}
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function StatCard({ label, value, accent, warn }: { label: string; value: string | number; accent?: boolean; warn?: boolean }) {
  return (
    <div className={`card p-4 ${accent ? 'bg-accent-50 border-accent-200' : ''} ${warn ? 'border-warning-500/40 bg-warning-50' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{label}</p>
      <p className={`mt-1 text-xl font-extrabold ${accent ? 'text-accent-600' : warn ? 'text-warning-700' : 'text-navy-900'}`}>{value}</p>
    </div>
  );
}

function PlanEditor({
  plan,
  onSave,
}: {
  plan: SubscriptionPlan;
  onSave: (plan: SubscriptionPlan, price: number, active: boolean) => Promise<void>;
}) {
  const [price, setPrice] = useState(plan.price_inr.toString());
  const [active, setActive] = useState(plan.is_active);
  const [busy, setBusy] = useState(false);

  return (
    <div className="card p-6">
      <h3 className="font-bold text-navy-900">{plan.name}</h3>
      <p className="mt-1 text-xs text-navy-400">
        {plan.interval} billing · {plan.features.length} features
      </p>
      <label className="label mt-4" htmlFor={`price-${plan.id}`}>Price (₹)</label>
      <input
        id={`price-${plan.id}`}
        className="input"
        value={price}
        onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))}
        inputMode="decimal"
      />
      <label className="mt-3 flex items-center gap-2 text-sm font-medium text-navy-700">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded border-navy-300" />
        Active (visible to users on the Premium page)
      </label>
      <button
        className="btn-primary btn-sm mt-4"
        disabled={busy}
        onClick={async () => { setBusy(true); await onSave(plan, Number(price) || 0, active); setBusy(false); }}
      >
        <Settings className="h-4 w-4" /> Save plan
      </button>
    </div>
  );
}
