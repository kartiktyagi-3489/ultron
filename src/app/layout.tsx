import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import Navbar from "@/components/Navbar";

const rawVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const googleVerificationToken = rawVerification
  ? (rawVerification.match(/content=["']([^"']+)["']/)?.[1] ?? rawVerification.trim())
  : undefined;

export const metadata: Metadata = {
  title: "ULTRON — Personal Voice AI Assistant",
  description: "Next-generation personal voice AI assistant powered by Gemini and ElevenLabs",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  verification: googleVerificationToken
    ? { google: googleVerificationToken }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#ff3046",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050508] text-foreground min-h-screen flex flex-col selection:bg-ultron-red selection:text-white cyber-grid relative">
        
        {/* Subtle background cosmic glows */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px] radial-red-glow pointer-events-none -z-10" />
        <div className="fixed bottom-0 right-10 w-[500px] h-[400px] radial-cyan-glow pointer-events-none -z-10" />

        <SessionProvider>
          <Navbar />
          <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
            {children}
          </main>
          <footer className="border-t border-ultron-border/20 py-4 px-4 text-center text-[11px] font-mono text-zinc-500 pb-20 md:pb-4">
            <span>ULTRON Voice AI</span>
            <span className="mx-2">•</span>
            <Link href="/privacy" className="hover:text-ultron-cyan underline transition-colors">
              Privacy Policy
            </Link>
            <span className="mx-2">•</span>
            <Link href="/terms" className="hover:text-ultron-cyan underline transition-colors">
              Terms of Service
            </Link>
          </footer>
        </SessionProvider>
      </body>
    </html>
  );
}
