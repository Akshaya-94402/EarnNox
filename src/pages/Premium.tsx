import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, Check, X, CalendarDays, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatINR, formatDate, trialDaysLeft, type SubscriptionPlan } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Spinner, Toast, type ToastState } from '@/components/ui/Feedback';

export default function Premium() {
  const { session, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [consenting, setConsenting] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price_inr');
      setPlans((data as SubscriptionPlan[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const daysLeft = trialDaysLeft(profile?.trial_ends_at);
  const onTrial = daysLeft > 0 && !profile?.is_premium;

  const subscribe = async (plan: SubscriptionPlan, consented: boolean) => {
    if (!session) {
      navigate('/login', { state: { from: '/premium' } });
      return;
    }
    if (!consented) {
      setConsenting(plan.id);
      return;
    }
    setPending(true);
    const { error } = await supabase.from('user_subscriptions').insert({
      plan_id: plan.id,
      status: 'pending_payment',
    });
    setPending(false);
    setConsenting(null);
    if (error) {
      setToast({ type: 'error', message: 'Could not start the subscription request. Please try again.' });
      return;
    }
    await refreshProfile();
    setToast({
      type: 'success',
      message: `Subscription request for ${plan.name} recorded. Payments run in test mode — an admin will activate it once payment is confirmed.`,
    });
  };

  return (
    <div className="container-app max-w-5xl py-12">
      <div className="text-center">
        <span className="badge bg-brand-100 text-brand-700"><Crown className="h-3.5 w-3.5" /> Premium Membership</span>
        <h1 className="section-title mt-3">Go further with Premium</h1>
        <p className="mx-auto mt-2 max-w-2xl text-navy-600">
          Optional membership with extra features. Your basic account always works — and Premium never
          blocks access to money you have already earned.
        </p>
      </div>

      {/* Trial status */}
      {profile && profile.user_role === 'student' && (
        <div className={`card mt-8 p-6 ${onTrial ? 'bg-accent-50 border-accent-200' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-navy-900">
                {profile.is_premium ? 'Premium active' : onTrial ? 'Your free trial' : 'Trial ended'}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-navy-600">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-brand-600" />
                  {profile.trial_ends_at ? `Trial ends: ${formatDate(profile.trial_ends_at)}` : ''}
                </span>
                {onTrial && <span className="badge bg-accent-100 text-accent-700">{daysLeft} day{daysLeft !== 1 ? 's' : ''} remaining</span>}
              </p>
            </div>
            {profile.is_premium && (
              <span className="badge bg-brand-100 text-brand-700">
                <Crown className="h-3.5 w-3.5" /> Premium badge enabled
              </span>
            )}
          </div>
        </div>
      )}

      {/* Plans */}
      {loading ? (
        <Spinner label="Loading plans..." />
      ) : plans.length === 0 ? (
        <div className="card mt-8 border-dashed p-10 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-navy-300" />
          <h2 className="mt-3 font-bold text-navy-900">Plans are being configured</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-navy-500">
            Subscription prices are set by platform admins and are not published yet. Please check back soon.
            Your free trial and basic account remain fully usable.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.id} className={`card p-8 ${plan.interval === 'yearly' ? 'border-brand-300 ring-1 ring-brand-200' : ''}`}>
              <h3 className="text-lg font-bold text-navy-900">{plan.name}</h3>
              <p className="mt-2 text-3xl font-extrabold text-brand-700">
                {plan.price_inr > 0 ? formatINR(plan.price_inr) : 'Contact admin'}
                {plan.price_inr > 0 && <span className="text-sm font-medium text-navy-500">/{plan.interval === 'monthly' ? 'month' : 'year'}</span>}
              </p>
              {plan.description && <p className="mt-2 text-sm text-navy-500">{plan.description}</p>}
              <ul className="mt-5 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-navy-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" /> {f}
                  </li>
                ))}
              </ul>
              <button
                className="btn-primary mt-6 w-full"
                onClick={() => subscribe(plan, false)}
                disabled={pending}
              >
                {plan.price_inr > 0 ? `Subscribe — ${formatINR(plan.price_inr)}` : 'Request subscription'}
              </button>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] text-navy-400">
                <X className="mt-0.5 h-3 w-3 shrink-0 text-navy-300" />
                No automatic charges. Easy cancellation anytime. Payments run in test mode until Razorpay is configured.
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Consent modal */}
      {consenting && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/50 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md p-6">
            <h2 className="text-lg font-bold">Confirm your subscription</h2>
            <p className="mt-2 text-sm text-navy-600">
              By continuing you explicitly consent to subscribing to this plan at the displayed price.
              EarnNox will never charge you automatically, and you can cancel anytime from your dashboard.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                className="btn-primary flex-1"
                disabled={pending}
                onClick={() => subscribe(plans.find((p) => p.id === consenting)!, true)}
              >
                {pending ? 'Processing...' : 'I agree — continue'}
              </button>
              <button className="btn-outline" onClick={() => setConsenting(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="card mt-10 p-6">
        <h2 className="font-bold text-navy-900">Premium features</h2>
        <div className="mt-4 grid gap-3 text-sm text-navy-600 sm:grid-cols-2">
          {[
            'Premium Badge on your profile',
            'Additional skill-related resources',
            'Advanced job filters',
            'Priority support',
            'Premium analytics',
            'Additional profile customization',
            'Application tracking enhancements',
          ].map((f) => (
            <p key={f} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-accent-500" /> {f}
            </p>
          ))}
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
