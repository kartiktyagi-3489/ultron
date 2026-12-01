import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — ULTRON Voice AI',
  description: 'Privacy Policy and Google API Data Usage Disclosure for ULTRON Voice AI.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 py-4">
      <div className="flex items-center justify-between border-b border-ultron-border pb-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-ultron-cyan" />
          <div>
            <h1 className="text-2xl font-black text-white tracking-wide">PRIVACY POLICY</h1>
            <p className="text-xs font-mono text-zinc-400">
              ULTRON Voice AI • Last Updated: December 1, 2026
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Core
        </Link>
      </div>

      <div className="bg-ultron-card border border-ultron-border rounded-2xl p-6 flex flex-col gap-5 text-sm text-zinc-300 leading-relaxed">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">1. Overview</h2>
          <p>
            <strong>ULTRON Voice AI</strong> (&ldquo;Ultron&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) is a personal voice AI assistant web application available at{' '}
            <span className="text-ultron-cyan">https://ultron-chi-gules.vercel.app</span>. This Privacy Policy explains how we collect, use, store, and protect your information, including data accessed through Google OAuth 2.0 APIs.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">2. Information We Collect</h2>
          <ul className="list-disc pl-5 flex flex-col gap-1.5">
            <li>
              <strong>Voice &amp; Text Inputs:</strong> Voice commands transcribed via your browser&apos;s Web Speech API and text messages you submit to interact with Ultron.
            </li>
            <li>
              <strong>Personal Memories:</strong> Facts, goals, preferences, tasks, and meeting summaries you explicitly save or allow Ultron to store in the Memory dashboard.
            </li>
            <li>
              <strong>Google Account &amp; OAuth Data:</strong> If you choose to connect your Google account, we request OAuth 2.0 access tokens for:
              <ul className="list-disc pl-5 mt-1 text-zinc-400">
                <li><code>openid</code>, <code>email</code>, <code>profile</code>: To identify your signed-in session.</li>
                <li><code>https://www.googleapis.com/auth/youtube.readonly</code>: To read your YouTube channel statistics, latest videos, and comments for your dashboard and Morning Brief.</li>
                <li><code>https://www.googleapis.com/auth/calendar.readonly</code> &amp; <code>https://www.googleapis.com/auth/calendar.events</code>: To display your daily schedule and create calendar events when you explicitly ask Ultron to schedule a meeting.</li>
              </ul>
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">3. How We Use Your Data</h2>
          <ul className="list-disc pl-5 flex flex-col gap-1.5">
            <li>To generate personalized AI responses using Google Gemini APIs.</li>
            <li>To synthesize spoken responses via ElevenLabs Text-to-Speech.</li>
            <li>To display your YouTube analytics, draft comment replies (never posted without your explicit action), and manage your Google Calendar events at your direction.</li>
            <li>We <strong>do not</strong> sell, rent, or trade your personal data or Google user data to third parties or advertisers.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">4. Google API Services User Data Policy Compliance</h2>
          <p>
            ULTRON Voice AI&apos;s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noreferrer"
              className="text-ultron-cyan underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. Google Workspace and YouTube data are never used to train generalized AI/ML models.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">5. Data Security, Retention &amp; Deletion</h2>
          <p>
            All API keys and OAuth secrets are stored securely in server-side environment variables and are never exposed to the browser. OAuth tokens are stored solely in encrypted NextAuth session cookies. You may revoke Ultron&apos;s access at any time by clicking &ldquo;Disconnect Google&rdquo; in the Google Hub or via your{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noreferrer"
              className="text-ultron-cyan underline"
            >
              Google Account Permissions
            </a>{' '}
            page, and you may edit or delete any stored memories on the Memory page.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">6. Contact</h2>
          <p>
            If you have any questions about this Privacy Policy or data deletion requests, contact the developer at{' '}
            <a href="mailto:kartiktyagi3489@gmail.com" className="text-ultron-cyan underline">
              kartiktyagi3489@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
