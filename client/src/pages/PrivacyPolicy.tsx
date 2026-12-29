import { Link } from 'react-router-dom'
import { ArrowLeft, Shield } from 'lucide-react'

export default function PrivacyPolicy() {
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
              <Shield size={20} />
            </div>
            <h1 className="font-serif text-3xl leading-tight font-medium tracking-tight text-text-primary sm:text-4xl">
              Privacy Policy
            </h1>
          </div>
          <p className="mt-4 font-sans text-sm leading-relaxed text-text-muted">
            Effective Date: October 2026
          </p>
          <p className="mt-2 font-sans text-[15px] leading-7 text-text-secondary">
            This Privacy Policy explains how SQL Compass collects, uses, and protects your information.
          </p>
        </header>

        <article className="divide-y divide-border font-sans text-[15px] leading-7 text-text-secondary">
          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              1. Information We Collect
            </h2>
            <p className="mb-3">
              When you sign in using Google OAuth 2.0 or credentials, we receive basic profile information: your name, email address, and profile picture URL. We store this strictly to identify your account and personalize your progress tracking.
            </p>
            <p>
              We store execution queries, challenge completion status, and experience points (XP) to maintain your mission progress.
            </p>
          </section>

          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              2. Token and Session Security
            </h2>
            <p>
              SQL Compass does not store authentication session tokens in browser localStorage. Session tokens are transmitted exclusively via encrypted, HttpOnly, SameSite cookies to protect against cross-site scripting (XSS) and token theft.
            </p>
          </section>

          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              3. Third-Party Data Sharing
            </h2>
            <p>
              We do not sell, rent, or share personal user data with third-party marketers or data brokers. Google OAuth tokens are validated server-side using Google Auth Library and are not exposed.
            </p>
          </section>

          <section className="py-8">
            <h2 className="mb-3 font-display text-lg font-semibold tracking-tight text-text-primary">
              4. Data Retention and Deletion
            </h2>
            <p>
              You may request complete account deletion or review of your stored data at any time by contacting our administrators.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
