export type UserRole = 'student' | 'client' | 'admin';

export interface Profile {
  id: string;
  user_role: UserRole;
  full_name: string;
  phone: string | null;
  date_of_birth: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  guardian_consent: boolean;
  guardian_consent_at: string | null;
  trial_ends_at: string | null;
  is_premium: boolean;
  premium_expires_at: string | null;
  created_at: string;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  bio: string | null;
  education: string | null;
  skills: string[];
  portfolio_urls: string[];
}

export interface ClientProfile {
  id: string;
  user_id: string;
  organization_name: string | null;
  is_business: boolean;
  website_url: string | null;
  verification_status: 'unverified' | 'pending' | 'verified';
}

export interface JobCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  is_remote: boolean;
}

export type JobStatus = 'pending' | 'approved' | 'rejected' | 'closed' | 'draft';

export interface Job {
  id: string;
  client_id: string;
  category_id: string | null;
  title: string;
  description: string;
  skills_required: string[];
  budget_min: number | null;
  budget_max: number | null;
  fixed_budget: number | null;
  duration: string | null;
  deadline: string | null;
  work_type: 'remote' | 'local';
  location: string | null;
  min_age: number;
  max_workers: number;
  status: JobStatus;
  admin_note: string | null;
  is_featured: boolean;
  created_at: string;
  job_categories?: Pick<JobCategory, 'slug' | 'name' | 'icon'> | null;
  client_profiles?: Pick<ClientProfile, 'organization_name' | 'is_business' | 'verification_status'> | null;
  profiles?: Pick<Profile, 'full_name'> | null;
}

export type ApplicationStatus =
  | 'pending'
  | 'under_review'
  | 'accepted'
  | 'rejected'
  | 'in_progress'
  | 'submitted'
  | 'revision_requested'
  | 'approved'
  | 'completed';

export interface Application {
  id: string;
  job_id: string;
  student_id: string;
  cover_note: string | null;
  status: ApplicationStatus;
  agreed_amount: number | null;
  client_note: string | null;
  created_at: string;
  jobs?: Job | null;
  profiles?: Pick<Profile, 'full_name'> | null;
  student_profiles?: Pick<StudentProfile, 'skills' | 'bio'> | null;
  work_submissions?: WorkSubmission[] | null;
}

export interface WorkSubmission {
  id: string;
  application_id: string;
  student_id: string;
  work_links: string[];
  notes: string | null;
  created_at: string;
}

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'disputed';

export interface Payment {
  id: string;
  application_id: string;
  job_client_id: string;
  student_id: string;
  amount: number;
  status: PaymentStatus;
  paid_at: string | null;
  note: string | null;
  created_at: string;
  applications?: {
    id: string;
    jobs?: Pick<Job, 'title'> | null;
  } | null;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  interval: 'monthly' | 'yearly';
  price_inr: number;
  description: string | null;
  features: string[];
  is_active: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string | null;
  status: 'pending_payment' | 'active' | 'cancelled' | 'expired';
  started_at: string | null;
  expires_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  subscription_plans?: SubscriptionPlan | null;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Complaint {
  id: string;
  user_id: string;
  application_id: string | null;
  subject: string;
  body: string;
  status: 'open' | 'in_review' | 'resolved';
  admin_reply: string | null;
  created_at: string;
}

export interface JobReport {
  id: string;
  job_id: string;
  reported_by: string;
  reason: string;
  details: string | null;
  status: 'open' | 'reviewed' | 'dismissed';
  created_at: string;
  jobs?: Pick<Job, 'title'> | null;
}

export interface Review {
  id: string;
  application_id: string;
  client_id: string;
  student_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface AdminRecord {
  id: string;
  admin_id: string | null;
  action: string;
  target_table: string | null;
  target_id: string | null;
  details: string | null;
  created_at: string;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'Pending',
  under_review: 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  submitted: 'Submitted',
  revision_requested: 'Revision Requested',
  approved: 'Approved',
  completed: 'Completed',
};

export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  pending: 'bg-warning-100 text-warning-700',
  under_review: 'bg-navy-100 text-navy-800',
  accepted: 'bg-accent-100 text-accent-700',
  rejected: 'bg-error-100 text-error-700',
  in_progress: 'bg-brand-100 text-brand-800',
  submitted: 'bg-brand-100 text-brand-800',
  revision_requested: 'bg-warning-100 text-warning-700',
  approved: 'bg-accent-100 text-accent-700',
  completed: 'bg-accent-100 text-accent-700',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  paid: 'Paid',
  disputed: 'Disputed',
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: 'bg-warning-100 text-warning-700',
  processing: 'bg-navy-100 text-navy-800',
  paid: 'bg-accent-100 text-accent-700',
  disputed: 'bg-error-100 text-error-700',
};

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function computeAge(dob: string | null | undefined): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
  return age;
}

export function trialDaysLeft(trialEndsAt: string | null | undefined): number {
  if (!trialEndsAt) return 0;
  const ms = new Date(trialEndsAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}
