import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, MapPin, IndianRupee, Calendar, Users, ShieldAlert, Briefcase, Filter,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatINR, formatDate, computeAge, type Job, type JobCategory } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Spinner, EmptyState, Toast, type ToastState } from '@/components/ui/Feedback';

export default function BrowseJobs() {
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? '');
  const [workType, setWorkType] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  const age = useMemo(() => computeAge(profile?.date_of_birth), [profile?.date_of_birth]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: jobData, error: jobError }, { data: catData }] = await Promise.all([
        supabase
          .from('jobs')
          .select(`*, job_categories (slug, name, icon),
             client_profiles!jobs_client_id_fkey (organization_name, is_business, verification_status),
             profiles!jobs_client_id_fkey (full_name)`)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .range(0, 99),
        supabase.from('job_categories').select('*').order('name'),
      ]);
      if (jobError) {
        setToast({ type: 'error', message: 'Could not load jobs. Please refresh the page.' });
      }
      setJobs((jobData as unknown as Job[]) ?? []);
      setCategories((catData as JobCategory[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    let list = jobs;
    if (category) list = list.filter((j) => j.job_categories?.slug === category);
    if (workType) list = list.filter((j) => j.work_type === workType);
    if (maxBudget) {
      const cap = Number(maxBudget);
      list = list.filter((j) => {
        const top = j.fixed_budget ?? j.budget_max ?? j.budget_min ?? 0;
        return top <= cap;
      });
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.skills_required.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list;
  }, [jobs, category, workType, maxBudget, search]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <div className="container-app py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Browse Jobs</h1>
          <p className="mt-1 text-navy-500">
            Genuine, admin-approved opportunities. Budgets are set by clients in ₹.
          </p>
        </div>
        {age !== null && age < 18 && (
          <span className="badge bg-warning-100 text-warning-700">
            <ShieldAlert className="h-3.5 w-3.5" /> Showing only age-appropriate remote jobs for you
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="card mt-6 p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              className="input pl-9"
              placeholder="Search by title, skill..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setParam('q', e.target.value); }}
              aria-label="Search jobs"
            />
          </div>
          <select
            className="input"
            value={category}
            onChange={(e) => { setCategory(e.target.value); setParam('category', e.target.value); }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select
            className="input"
            value={workType}
            onChange={(e) => setWorkType(e.target.value)}
            aria-label="Filter by work type"
          >
            <option value="">Remote &amp; local</option>
            <option value="remote">Remote only</option>
            <option value="local">Local only</option>
          </select>
          <select
            className="input"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            aria-label="Filter by maximum budget"
          >
            <option value="">Any budget</option>
            <option value="300">Up to ₹300</option>
            <option value="500">Up to ₹500</option>
            <option value="1000">Up to ₹1,000</option>
            <option value="2000">Up to ₹2,000</option>
          </select>
        </div>
        {age !== null && age < 18 && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-navy-500">
            <Filter className="h-3.5 w-3.5" />
            Local (in-person) jobs are hidden for account holders under 18, as required by our safety policy.
          </p>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading jobs..." />
      ) : filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Briefcase}
            title="No jobs match your filters"
            description="Try changing the category, budget, or search words. New jobs are added as clients post them."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => {
            const isMinor = age !== null && age < 18;
            const isLocal = job.work_type === 'local';
            if (isMinor && (isLocal || job.min_age > age)) return null;
            return <JobCard key={job.id} job={job} />;
          })}
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export function JobCard({ job }: { job: Job }) {
  const budget =
    job.fixed_budget !== null
      ? formatINR(job.fixed_budget)
      : job.budget_min !== null && job.budget_max !== null
        ? `${formatINR(job.budget_min)}–${formatINR(job.budget_max)}`
        : job.budget_min !== null
          ? `${formatINR(job.budget_min)}+`
          : 'See job';

  return (
    <Link to={`/jobs/${job.id}`} className="card-hover flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-navy-900 group-hover:text-brand-700">{job.title}</h3>
        <span className={`badge shrink-0 ${job.work_type === 'remote' ? 'bg-accent-100 text-accent-700' : 'bg-warning-100 text-warning-700'}`}>
          {job.work_type === 'remote' ? 'Remote' : 'Local'}
        </span>
      </div>
      {job.job_categories && (
        <span className="mt-1 text-xs font-semibold text-brand-600">{job.job_categories.name}</span>
      )}
      <p className="mt-2 line-clamp-2 text-sm text-navy-500">{job.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-navy-600">
        <span className="inline-flex items-center gap-1.5"><IndianRupee className="h-3.5 w-3.5 text-accent-600" /> {budget}</span>
        <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {job.deadline ? formatDate(job.deadline) : 'Flexible'}</span>
        <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {job.work_type === 'remote' ? 'Work from home' : job.location || 'On location'}</span>
        <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {job.max_workers} worker{job.max_workers > 1 ? 's' : ''}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.skills_required.slice(0, 4).map((s) => (
          <span key={s} className="badge bg-navy-50 text-navy-600">{s}</span>
        ))}
      </div>
      <p className="mt-4 border-t border-navy-100 pt-3 text-xs text-navy-400">
        Age {job.min_age}+ · Posted by {job.client_profiles?.organization_name || job.profiles?.full_name || 'Verified client'}
      </p>
    </Link>
  );
}
