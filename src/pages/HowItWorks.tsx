import { Link } from 'react-router-dom';
import { UserPlus, Briefcase, Send, CheckCircle2, IndianRupee, ShieldCheck } from 'lucide-react';

const studentSteps = [
  { icon: UserPlus, title: 'Register & verify', desc: 'Sign up with your email, phone, and date of birth. Minors need guardian consent. Your 5-day free trial starts immediately.' },
  { icon: Briefcase, title: 'Browse & apply', desc: 'Search approved jobs by category, budget, and duration. Every listing shows the budget in ₹, deadline, and age eligibility.' },
  { icon: Send, title: 'Submit your work', desc: 'Once accepted, complete the task and upload your work. Clients can request revisions if needed.' },
  { icon: IndianRupee, title: 'Get approved & track payment', desc: 'After client approval, the payment record appears in your earnings with a clear status.' },
];

const clientSteps = [
  { icon: UserPlus, title: 'Register your account', desc: 'Create a client account as an individual or business. Verification is applied where appropriate.' },
  { icon: Briefcase, title: 'Post a job', desc: 'Describe the work, set your budget in ₹, deadline, skills needed, and number of workers. Admins review it before it goes live.' },
  { icon: ShieldCheck, title: 'Review applications', desc: 'Accept the students who fit. Assign the task and communicate through the platform.' },
  { icon: CheckCircle2, title: 'Approve & record payment', desc: 'Review submissions, request revisions, approve final work, and record the payment status.' },
];

export default function HowItWorks() {
  return (
    <div className="container-app max-w-5xl py-12">
      <h1 className="section-title">How EarnNox Works</h1>
      <p className="mt-2 max-w-2xl text-navy-600">
        A transparent workflow from registration to payment, with admin moderation keeping the platform safe.
      </p>

      <h2 className="mt-10 text-xl font-bold text-brand-700">For Students</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {studentSteps.map((s, i) => (
          <div key={s.title} className="card p-6">
            <span className="text-xs font-bold uppercase text-navy-400">Step {i + 1}</span>
            <s.icon className="mt-2 h-7 w-7 text-brand-600" />
            <h3 className="mt-3 font-bold text-navy-900">{s.title}</h3>
            <p className="mt-1.5 text-sm text-navy-500">{s.desc}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-bold text-brand-700">For Clients</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {clientSteps.map((s, i) => (
          <div key={s.title} className="card p-6">
            <span className="text-xs font-bold uppercase text-navy-400">Step {i + 1}</span>
            <s.icon className="mt-2 h-7 w-7 text-brand-600" />
            <h3 className="mt-3 font-bold text-navy-900">{s.title}</h3>
            <p className="mt-1.5 text-sm text-navy-500">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="card mt-12 bg-navy-950 p-8 text-white">
        <h2 className="text-xl font-bold">Application statuses you will see</h2>
        <p className="mt-2 text-sm text-navy-300">Every application moves through clear statuses:</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Pending', 'Under Review', 'Accepted', 'Rejected', 'In Progress', 'Submitted', 'Revision Requested', 'Approved', 'Completed'].map((s) => (
            <span key={s} className="badge bg-navy-800 text-navy-100">{s}</span>
          ))}
        </div>
        <p className="mt-4 text-xs text-navy-400">
          EarnNox never guarantees jobs or earnings. All budgets are illustrative and set by clients.
        </p>
      </div>

      <div className="mt-8 text-center">
        <Link to="/register/student" className="btn-primary">Get started free</Link>
      </div>
    </div>
  );
}
