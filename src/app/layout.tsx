import type { Metadata, Viewport } from "next";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "ULTRON — Personal Voice AI Assistant",
  description: "Next-generation personal voice AI assistant powered by Gemini 2.5 Flash and ElevenLabs",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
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
        </SessionProvider>
      </body>
    </html>
  );
}
