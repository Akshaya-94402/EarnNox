import StaticPage from './StaticPage';

export function FAQPage() {
  const faqs = [
    ['Do I need to buy a course to join EarnNox?', 'No. Skill-learning courses are never compulsory on EarnNox. You apply for jobs using the skills you already have — such as Canva design, writing, tutoring, or data entry.'],
    ['How does the 5-day free trial work?', 'Your trial starts immediately after successful registration and verification. Your dashboard shows the trial start date, expiry date, and remaining days. We notify you before it expires.'],
    ['What happens when my trial ends?', 'You can continue with a free basic account or optionally upgrade to Premium. Basic accounts keep full access to their completed job records and earned money — always.'],
    ['Does Premium guarantee jobs or earnings?', 'No. EarnNox never guarantees jobs or earnings, with or without Premium. Premium only adds convenience features like advanced filters and priority support.'],
    ['Are the budgets on jobs guaranteed?', 'No. Clients decide the payment amount, and budgets shown are illustrative. The agreed amount is always displayed before you accept a job, with no hidden conditions.'],
    ['Can school students under 18 use EarnNox?', 'Yes, with guardian consent. Minors can access age-appropriate remote creative and educational tasks only. Local in-person jobs are restricted to adults aged 18 and above, or permitted supervised activities with guardian approval and supervision.'],
    ['How do payments work?', 'Clients record payment status for approved work. You can track every payment in your dashboard, view your payment history, and raise a dispute if something goes wrong.'],
    ['What if I see a suspicious job?', 'Use the "Report this job" button on any job page. Our moderation team reviews every report and removes jobs that break our rules — including fake reviews, spam, phishing, and academic cheating.'],
  ];
  return (
    <StaticPage title="Frequently Asked Questions">
      {faqs.map(([q, a]) => (
        <div key={q} className="card p-5">
          <h2>{q}</h2>
          <p className="mt-2">{a}</p>
        </div>
      ))}
    </StaticPage>
  );
}

export function PrivacyPage() {
  return (
    <StaticPage title="Privacy Policy">
      <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })}. This is a template policy — obtain appropriate legal review before launching publicly.</p>
      <h2>1. Information we collect</h2>
      <p>We collect the information you provide at registration (name, email, phone, date of birth), guardian consent details for minors, profile information (skills, portfolio links), and records of your activity on the platform such as applications, submissions, and payment records.</p>
      <h2>2. How we use it</h2>
      <p>Your data is used to operate the platform: verifying age and eligibility, matching students to jobs, tracking applications and payments, providing notifications, ensuring safety and moderation, and complying with legal obligations.</p>
      <h2>3. Children and minors</h2>
      <p>EarnNox may be used by people under 18 only with appropriate guardian consent. Minors are restricted to age-appropriate remote creative and educational tasks. We do not knowingly permit minors to access local in-person jobs.</p>
      <h2>4. Data sharing</h2>
      <p>We share the minimum information necessary: clients see student names, skills, and applications for their own jobs; students see client display names and verification status. We do not sell personal data.</p>
      <h2>5. Security</h2>
      <p>We use encrypted connections, secure password handling, role-based access controls, and database-level security rules to protect your data. Payment gateway credentials are never stored on our servers.</p>
      <h2>6. Your rights</h2>
      <p>You may access, correct, or request deletion of your personal data by contacting us. We follow applicable Indian laws and data-protection requirements, including the Digital Personal Data Protection Act where applicable.</p>
      <h2>7. Contact</h2>
      <p>For privacy questions, use the Contact Us page.</p>
    </StaticPage>
  );
}

export function TermsPage() {
  return (
    <StaticPage title="Terms and Conditions">
      <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })}. This is a template — obtain appropriate legal review before launching publicly.</p>
      <h2>1. About EarnNox</h2>
      <p>EarnNox is a platform connecting students seeking work opportunities with clients posting jobs. EarnNox is not an employer, does not guarantee jobs or earnings, and does not set market rates.</p>
      <h2>2. Eligibility and safety</h2>
      <p>Students under 18 require guardian consent and are limited to age-appropriate remote creative and educational tasks. Local in-person jobs are restricted to adults aged 18+ or permitted supervised activities with guardian approval and supervision. Hazardous, physically dangerous, or legally prohibited work is strictly forbidden. Unsupervised meetings with strangers are prohibited.</p>
      <h2>3. Prohibited use</h2>
      <p>Fake reviews, spam, phishing, academic cheating, identity misuse, unauthorized personal-data collection, and any illegal activity are prohibited. Accounts violating these rules may be suspended.</p>
      <h2>4. Payments</h2>
      <p>Clients decide and display payment amounts. The agreed amount must be shown before a student accepts a job. Hidden payment conditions are not allowed. Payment records and transactions are maintained on the platform. EarnNox does not process live payments until payment infrastructure is properly configured and authorized.</p>
      <h2>5. Free trial and Premium</h2>
      <p>The first 5 days after registration are a free trial. Premium membership is optional; prices are configured by admins and displayed before purchase. Explicit consent is required before subscribing. There are no automatic charges; cancellation is available anytime. Premium never restricts access to completed job records or earned money, and never guarantees jobs or earnings.</p>
      <h2>6. Disputes</h2>
      <p>Disputes can be raised through the complaint mechanism in your dashboard. EarnNox facilitates resolution but is not liable for client-student agreements.</p>
      <h2>7. Liability</h2>
      <p>To the maximum extent permitted by law, EarnNox is not liable for indirect damages, lost earnings, or losses arising from third-party conduct on the platform.</p>
    </StaticPage>
  );
}

export function SafetyPage() {
  return (
    <StaticPage title="Safety Guidelines">
      <h2>For students</h2>
      <ul>
        <li>Never pay any fee to apply for a job. Genuine clients never ask students for money.</li>
        <li>Never share identity documents, bank OTPs, or passwords with anyone on the platform.</li>
        <li>Minors: use only remote creative and educational tasks. Do not accept local in-person jobs.</li>
        <li>Adults (18+) taking local jobs: meet in public places, keep a guardian informed, and never attend unsupervised meetings with strangers.</li>
        <li>Report suspicious jobs using the Report button. Examples: requests for money, personal data collection, or inappropriate tasks.</li>
      </ul>
      <h2>For clients</h2>
      <ul>
        <li>Post only genuine jobs with honest descriptions and clear budgets.</li>
        <li>Never ask students for money, deposits, or identity documents.</li>
        <li>Respect age eligibility: do not assign local or adult-restricted work to minors.</li>
        <li>Keep communication and payments on the platform so records protect both sides.</li>
      </ul>
      <h2>Platform rules</h2>
      <ul>
        <li>Every job is reviewed by admins before going live.</li>
        <li>Hazardous, physically dangerous, or legally prohibited work is removed and the poster banned.</li>
        <li>Fake reviews, spam, phishing, and academic cheating are prohibited.</li>
        <li>Accounts can block and report other users; reports are reviewed by the moderation team.</li>
      </ul>
      <p className="rounded-xl bg-accent-50 p-4 font-medium text-accent-700">
        If you ever feel unsafe, stop the work immediately and report it. Guardian supervision is required
        for any permitted in-person activity involving minors.
      </p>
    </StaticPage>
  );
}

export function ContactPage() {
  return (
    <StaticPage title="Contact Us">
      <p>Questions, feedback, or a complaint? We want to hear from you.</p>
      <div className="card p-6">
        <h2>Support</h2>
        <p className="mt-2">
          Email: <strong>support@earnnox.app</strong> (placeholder — replace with your official support email)
        </p>
        <p className="mt-2">
          Response time: typically 2–3 working days. Premium members receive priority support.
        </p>
      </div>
      <div className="card p-6">
        <h2>Report something urgent</h2>
        <p className="mt-2">
          For suspicious jobs or safety concerns, use the <strong>Report this job</strong> button on the job
          page, or the complaint form in your dashboard. Reports go directly to the moderation team.
        </p>
      </div>
      <p className="text-xs text-navy-400">
        EarnNox is a platform for students and clients. We never guarantee jobs or earnings.
      </p>
    </StaticPage>
  );
}
