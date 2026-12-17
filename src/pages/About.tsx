import { Link } from 'react-router-dom';
import { Target, Eye, ShieldCheck, Users, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="container-app max-w-4xl py-12">
      <h1 className="section-title">About EarnNox</h1>
      <p className="mt-2 text-lg text-navy-600">
        Discover Skills. Find Opportunities. Earn with Confidence.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <Target className="h-7 w-7 text-brand-600" />
          <h2 className="mt-3 font-bold text-navy-900">Our purpose</h2>
          <p className="mt-2 text-sm text-navy-600">
            EarnNox is an online job opportunity platform designed primarily for students who have
            completed their 10th class. We help students use the skills they already have to find genuine
            work opportunities and earn money in their free time — no courses required.
          </p>
        </div>
        <div className="card p-6">
          <Eye className="h-7 w-7 text-brand-600" />
          <h2 className="mt-3 font-bold text-navy-900">Our approach</h2>
          <p className="mt-2 text-sm text-navy-600">
            Clients post jobs and decide their budgets. Admins review every posting before it goes live.
            Students apply, submit work, and track payments transparently — with the agreed amount always
            shown before accepting a job.
          </p>
        </div>
        <div className="card p-6">
          <ShieldCheck className="h-7 w-7 text-accent-500" />
          <h2 className="mt-3 font-bold text-navy-900">Safety commitments</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-navy-600">
            <li>Age verification and guardian consent for minors</li>
            <li>Local jobs restricted to adults 18+ or supervised activities</li>
            <li>Job moderation and easy reporting of suspicious posts</li>
            <li>Never guaranteeing jobs or earnings</li>
          </ul>
        </div>
        <div className="card p-6">
          <Users className="h-7 w-7 text-brand-600" />
          <h2 className="mt-3 font-bold text-navy-900">Who it serves</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-navy-600">
            <li><strong>Students</strong> — find safe, genuine, mostly online work</li>
            <li><strong>Clients</strong> — hire motivated, skilled students at budgets they set</li>
            <li><strong>Admins</strong> — moderate jobs, verify accounts, resolve complaints</li>
          </ul>
        </div>
      </div>

      <div className="card mt-8 border-dashed p-6">
        <p className="text-sm text-navy-500">
          <strong>Note:</strong> EarnNox is a platform that connects students and clients. It is not an
          employer and does not guarantee any job or earning amount. All budgets shown are illustrative
          and decided solely by clients. Please obtain appropriate legal review before any public launch
          of the platform in your jurisdiction.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/register/student" className="btn-primary">Join as a Student <ArrowRight className="h-4 w-4" /></Link>
        <Link to="/register/client" className="btn-outline">Hire Talent</Link>
      </div>
    </div>
  );
}
