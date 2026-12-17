import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Menu, X, LayoutDashboard, Briefcase, LogOut, Bell, ShieldCheck,
  Search, HeartHandshake, Crown,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { LogoMark } from '@/components/ui/Logo';
import { trialDaysLeft } from '@/lib/types';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Browse Jobs' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/faqs', label: 'FAQs' },
];

function dashboardPath(role: string | undefined): string {
  if (role === 'admin') return '/admin';
  if (role === 'client') return '/client';
  return '/student';
}

export default function Layout() {
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const role = profile?.user_role;
  const navLinks = [...publicLinks];
  if (role === 'student') navLinks.splice(2, 0, { to: '/premium', label: 'Premium' });

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-navy-100 bg-white/90 backdrop-blur">
        <div className="container-app flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <LogoMark />
            <span className="font-display text-xl font-bold tracking-tight text-navy-900">
              Earn<span className="text-brand-600">Nox</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive ? 'text-brand-700 bg-brand-50' : 'text-navy-600 hover:text-navy-900 hover:bg-navy-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {role ? (
              <>
                <NotificationBell />
                {role !== 'admin' && (
                  <Link to="/premium" className="btn-outline btn-sm" title="Premium membership">
                    <Crown className="h-4 w-4 text-warning-500" />
                    {profile?.is_premium ? 'Premium' : trialDaysLeft(profile?.trial_ends_at) > 0
                      ? `Trial: ${trialDaysLeft(profile?.trial_ends_at)}d left`
                      : 'Upgrade'}
                  </Link>
                )}
                <Link to={dashboardPath(role)} className="btn-primary btn-sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button onClick={handleSignOut} className="btn-outline btn-sm" aria-label="Log out">
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline btn-sm">Log in</Link>
                <Link to="/register/student" className="btn-primary btn-sm">Join as a Student</Link>
                <Link to="/register/client" className="btn-secondary btn-sm">Hire Talent</Link>
              </>
            )}
          </div>

          <button
            className="rounded-lg p-2 text-navy-700 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-navy-100 bg-white lg:hidden">
            <nav className="container-app flex flex-col gap-1 py-3" aria-label="Mobile">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-navy-700'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-navy-100 pt-3">
                {role ? (
                  <>
                    <Link to={dashboardPath(role)} onClick={() => setOpen(false)} className="btn-primary w-full">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <button onClick={handleSignOut} className="btn-outline w-full">
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setOpen(false)} className="btn-outline w-full">Log in</Link>
                    <Link to="/register/student" onClick={() => setOpen(false)} className="btn-primary w-full">Join as a Student</Link>
                    <Link to="/register/client" onClick={() => setOpen(false)} className="btn-secondary w-full">Hire Talent</Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-navy-100 bg-navy-950 text-navy-200">
        <div className="container-app grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <LogoMark className="h-8 w-8" />
              <span className="font-display text-lg font-bold text-white">
                Earn<span className="text-brand-300">Nox</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-navy-300">
              Discover Skills. Find Opportunities. Earn with Confidence.
              Built for students who want to put their existing skills to work safely.
            </p>
            <p className="mt-3 text-xs text-navy-400">
              EarnNox never guarantees jobs or earnings. Illustrative budgets only.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/jobs" className="hover:text-white">Browse Jobs</Link></li>
              <li><Link to="/categories" className="hover:text-white">Job Categories</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/premium" className="hover:text-white">Premium Membership</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Trust &amp; Safety</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/safety" className="hover:text-white">Safety Guidelines</Link></li>
              <li><Link to="/report" className="hover:text-white">Report a Job</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/faqs" className="hover:text-white">FAQs</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Legal</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link to="/login/admin" className="hover:text-white">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-navy-900 py-5">
          <p className="container-app text-xs text-navy-400">
            © {new Date().getFullYear()} EarnNox. All rights reserved. Minors may access only age-appropriate remote creative and educational tasks.
          </p>
        </div>
      </footer>
    </div>
  );
}

function NotificationBell() {
  const [count] = useState(0);
  return (
    <Link to="/student" className="relative rounded-lg p-2 text-navy-600 hover:bg-navy-50" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-error-500 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

export function DashboardLinkRow() {
  return (
    <div className="flex gap-3 text-xs text-navy-500">
      <Search className="h-4 w-4" />
      <Briefcase className="h-4 w-4" />
      <ShieldCheck className="h-4 w-4" />
      <HeartHandshake className="h-4 w-4" />
    </div>
  );
}
