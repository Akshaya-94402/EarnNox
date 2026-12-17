import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, ShieldCheck, Wallet, Bell, Users, Palette,
  MapPin, GraduationCap, Globe, Star, BadgeCheck, IndianRupee, Clock,
} from 'lucide-react';

const categories = [
  { slug: 'creative', name: 'Creative Jobs', icon: Palette, desc: 'Canva design, reels, video editing, posters, and more.' },
  { slug: 'local', name: 'Local Jobs', icon: MapPin, desc: 'Event and store assistance near you. Age 18+ or supervised.' },
  { slug: 'educational', name: 'Educational Jobs', icon: GraduationCap, desc: 'Tuition, homework help, and study material creation.' },
  { slug: 'remote', name: 'Additional Remote Jobs', icon: Globe, desc: 'Writing, data entry, transcription, and other online work.' },
];

const steps = [
  { n: '1', title: 'Create your free account', desc: 'Register as a student with age verification and guardian consent where required. Your 5-day free trial starts right away.' },
  { n: '2', title: 'Add your existing skills', desc: 'No courses needed. Tell clients what you already know — Canva, writing, teaching, and more.' },
  { n: '3', title: 'Apply to genuine jobs', desc: 'Browse approved jobs with clear budgets in rupees, deadlines, and age eligibility.' },
  { n: '4', title: 'Submit work & get paid', desc: 'Deliver your work, get client approval, and track every payment transparently.' },
];

const why = [
  { icon: ShieldCheck, title: 'Safety first', desc: 'Job moderation, age eligibility on every job, guardian consent for minors, and easy reporting of suspicious posts.' },
  { icon: Wallet, title: 'Transparent payments', desc: 'The agreed amount is shown before you accept. No hidden conditions. Track every rupee.' },
  { icon: Bell, title: 'Clear status tracking', desc: 'Follow your application from Pending to Completed, with notifications at every step.' },
  { icon: Users, title: 'Genuine clients', desc: 'Clients are verified where appropriate, and admins review every job before it goes live.' },
];

const studentBenefits = [
  'Use skills you already have — no compulsory courses',
  'Online-first opportunities you can do from home',
  'Clear budgets in ₹ before you apply',
  'Payment history and approved earnings in one place',
  'Report and block suspicious jobs instantly',
];

const clientBenefits = [
  'Post jobs and decide your own budget',
  'Review applications and pick the right students',
  'Request revisions until the work is right',
  'Track all payments and job records in one dashboard',
  'Access to motivated, skilled students',
];

const sampleTestimonials = [
  { name: 'Sample Student A', role: 'Creative Jobs', text: 'This is clearly marked sample content. It shows where genuine student testimonials will appear once available.' },
  { name: 'Sample Student B', role: 'Remote Jobs', text: 'This is clearly marked sample content. It shows where genuine student testimonials will appear once available.' },
  { name: 'Sample Client', role: 'Small Business Owner', text: 'This is clearly marked sample content. It shows where genuine client testimonials will appear once available.' },
];

const faqs = [
  { q: 'Do I need to buy a course to join?', a: 'No. EarnNox never makes skill-learning courses compulsory. You apply using the skills you already have.' },
  { q: 'Is EarnNox free?', a: 'Every new account starts with a 5-day free trial. After that you can keep a free basic account or optionally upgrade to Premium. Premium is never required to access money you have already earned.' },
  { q: 'Are earnings guaranteed?', a: 'No. EarnNox never guarantees jobs or earnings. Budgets shown on jobs are set by clients and are illustrative of typical ranges.' },
  { q: 'Can school students apply?', a: 'Yes, for age-appropriate remote creative and educational tasks. Minors need guardian consent, and local in-person jobs are restricted to adults 18+ or permitted supervised activities.' },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-hero">
        <div className="container-app grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <span className="badge bg-brand-50 text-brand-700">
              <Sparkles className="h-3.5 w-3.5" /> For students who finished 10th class
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-navy-950 sm:text-5xl">
              Turn Your Skills Into <span className="text-brand-600">Opportunities.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-navy-600">
              Discover genuine opportunities, showcase your skills, and earn through meaningful work with EarnNox.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/jobs" className="btn-primary">
                Explore Jobs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register/student" className="btn-secondary">Join as a Student</Link>
              <Link to="/register/client" className="btn-outline">Hire Talent</Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-navy-500">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-accent-500" /> Moderated jobs</span>
              <span className="inline-flex items-center gap-1.5"><IndianRupee className="h-4 w-4 text-accent-500" /> Transparent ₹ budgets</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-accent-500" /> 5-day free trial</span>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-navy-900">Popular budgets (illustrative)</p>
                <BadgeCheck className="h-5 w-5 text-accent-500" />
              </div>
              {[
                ['Festival Poster', '₹300'],
                ['Instagram Reel Editing', '₹500–₹800'],
                ['Product Catalog Design', '₹800–₹1,500'],
                ['Video Editing', '₹800–₹2,000'],
              ].map(([job, price]) => (
                <div key={job} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                  <span className="text-sm font-semibold text-navy-800">{job}</span>
                  <span className="rounded-lg bg-accent-50 px-2.5 py-1 text-sm font-bold text-accent-700">{price}</span>
                </div>
              ))}
              <p className="text-[11px] text-navy-400">
                Illustrative budgets only — not guaranteed earnings or fixed market rates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-app py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Popular Job Categories</h2>
            <p className="mt-2 text-navy-500">Find the kind of work that fits your skills.</p>
          </div>
          <Link to="/categories" className="hidden text-sm font-semibold text-brand-700 hover:text-brand-800 sm:inline-flex sm:items-center sm:gap-1">
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.slug} to={`/jobs?category=${c.slug}`} className="card-hover group p-6">
              <div className="rounded-2xl bg-brand-50 p-3 w-fit group-hover:bg-brand-100 transition-colors">
                <c.icon className="h-6 w-6 text-brand-600" />
              </div>
              <h3 className="mt-4 font-bold text-navy-900">{c.name}</h3>
              <p className="mt-1.5 text-sm text-navy-500">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navy-950 py-16 text-white">
        <div className="container-app">
          <h2 className="section-title text-white">How EarnNox Works</h2>
          <p className="mt-2 text-navy-300">Four simple steps from signup to your first tracked payment.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-navy-800 bg-navy-900/60 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 font-display text-lg font-bold">
                  {s.n}
                </span>
                <h3 className="mt-4 font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-navy-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="container-app py-16">
        <h2 className="section-title">Why Choose EarnNox?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w) => (
            <div key={w.title} className="card p-6">
              <w.icon className="h-7 w-7 text-brand-600" />
              <h3 className="mt-3 font-bold text-navy-900">{w.title}</h3>
              <p className="mt-1.5 text-sm text-navy-500">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits split */}
      <section className="container-app grid gap-6 pb-16 lg:grid-cols-2">
        <div className="card p-8">
          <h3 className="text-xl font-bold text-navy-900">Student Benefits</h3>
          <ul className="mt-4 space-y-3">
            {studentBenefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-navy-700">
                <Star className="mt-0.5 h-4 w-4 shrink-0 text-warning-500" /> {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-8">
          <h3 className="text-xl font-bold text-navy-900">Client Benefits</h3>
          <ul className="mt-4 space-y-3">
            {clientBenefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-navy-700">
                <Star className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Trial + Premium */}
      <section className="container-app pb-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card bg-hero p-8">
            <span className="badge bg-accent-100 text-accent-700">Free Trial</span>
            <h3 className="mt-3 text-xl font-bold text-navy-900">First 5 days are completely free</h3>
            <p className="mt-2 text-sm text-navy-600">
              Your trial starts right after registration and verification. We show your remaining days,
              start date, and expiry date — and remind you before it ends.
            </p>
            <Link to="/register/student" className="btn-primary mt-5">Start your free trial</Link>
          </div>
          <div className="card border-brand-200 p-8">
            <span className="badge bg-brand-100 text-brand-700">Premium Membership</span>
            <h3 className="mt-3 text-xl font-bold text-navy-900">Optional Premium with admin-set prices</h3>
            <p className="mt-2 text-sm text-navy-600">
              Premium badge, advanced filters, priority support, and analytics. Prices are configured by admins
              and shown before purchase. No automatic charges, easy cancellation, and your earned money is always yours.
            </p>
            <Link to="/premium" className="btn-outline mt-5">See Premium plans</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-app pb-16">
        <h2 className="section-title">What people say</h2>
        <p className="mt-2 text-sm text-navy-500">
          Sample content — clearly marked until genuine testimonials are available.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {sampleTestimonials.map((t) => (
            <figure key={t.name} className="card border-dashed p-6">
              <div className="flex gap-0.5 text-warning-500" aria-label="Sample rating">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <blockquote className="mt-3 text-sm text-navy-700">"{t.text}"</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-bold text-navy-900">{t.name}</span>
                <span className="ml-2 badge bg-navy-100 text-navy-600">Sample</span>
                <p className="text-navy-500">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ teaser */}
      <section className="container-app pb-20">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q} className="card p-6">
              <h3 className="font-bold text-navy-900">{f.q}</h3>
              <p className="mt-2 text-sm text-navy-500">{f.a}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link to="/faqs" className="btn-outline">View all FAQs</Link>
        </div>
      </section>
    </>
  );
}
