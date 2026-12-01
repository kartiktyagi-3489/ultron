import React from 'react';
import Link from 'next/link';
import { FileText, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service — ULTRON Voice AI',
  description: 'Terms of Service for ULTRON Voice AI Assistant.',
};

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 py-4">
      <div className="flex items-center justify-between border-b border-ultron-border pb-4">
        <div className="flex items-center gap-3">
          <FileText className="w-7 h-7 text-ultron-red" />
          <div>
            <h1 className="text-2xl font-black text-white tracking-wide">TERMS OF SERVICE</h1>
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
          <h2 className="text-base font-bold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using ULTRON Voice AI (<code>https://ultron-chi-gules.vercel.app</code>), you agree to these Terms of Service and our{' '}
            <Link href="/privacy" className="text-ultron-cyan underline">
              Privacy Policy
            </Link>.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">2. Description of Service</h2>
          <p>
            ULTRON Voice AI is a personal productivity and voice assistant application integrating AI chat, voice synthesis, personal memory management, meeting summarization, and optional Google Calendar and YouTube read-only insights.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">3. Disclaimer</h2>
          <p>
            Market summaries and Morning Briefings provided by ULTRON are for general informational purposes only and do not constitute financial or investment advice.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-white">4. Contact</h2>
          <p>
            For support or questions, contact{' '}
            <a href="mailto:kartiktyagi3489@gmail.com" className="text-ultron-cyan underline">
              kartiktyagi3489@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
