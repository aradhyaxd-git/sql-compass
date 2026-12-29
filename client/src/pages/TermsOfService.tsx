import { Link } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'

export default function TermsOfService() {
  return (
    <div className="min-h-dvh bg-canvas px-6 py-12 text-text-primary sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 font-sans text-sm text-text-secondary no-underline transition-colors hover:text-brand"
        >
          <ArrowLeft size={15} />
          <span>Back to SQL Compass</span>
        </Link>

        <header className="border-b border-border pb-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-muted text-brand">
              <FileText size={20} />
            </div>
            <h1 className="font-serif text-3xl leading-tight font-medium tracking-tight text-text-primary sm:text-4xl">
              Terms of Service
            </h1>
          </div>
          <p className="mt-4 font-sans text-sm leading-relaxed text-text-muted">
            Effective Date: October 2026
          </p>
          <p className="mt-2 font-sans text-[15px] leading-7 text-text-secondary">
            By accessing or using SQL Compass, you agree to these Terms of Service.
          </p>
        </header>

        <article className="divide-y divide-border font-sans text-[15px] leading-7 text-text-secondary">
          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              1. Use of SQL Execution Sandbox
            </h2>
            <p>
              SQL Compass provides interactive query execution environments strictly for educational, learning, and interview preparation purposes. Automated abuse, denial of service attempts, or malicious exploits against the execution sandbox are strictly prohibited.
            </p>
          </section>

          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              2. Account Security and 2FA
            </h2>
            <p>
              Users are responsible for safeguarding their login credentials. We offer and strongly encourage enabling Time-Based One-Time Password (TOTP) two-factor authentication to secure administrative and developer accounts.
            </p>
          </section>

          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              3. Availability and Modifications
            </h2>
            <p>
              We reserve the right to update or modify features, challenge sets, and sandbox environments at any time to improve reliability and security.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
