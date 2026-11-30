'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signIn, signOut } from 'next-auth/react';
import { 
  Bot, 
  Brain, 
  Youtube, 
  Calendar, 
  Mic2, 
  Sun, 
  ShieldCheck, 
  LogIn, 
  LogOut,
  Sparkles,
  Radio
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const navItems = [
    { label: 'Voice Core', href: '/', icon: Bot },
    { label: 'Memory', href: '/memory', icon: Brain },
    { label: 'Google Hub', href: '/google', icon: Youtube },
    { label: 'Meeting Mode', href: '/meeting', icon: Mic2 },
    { label: 'Morning Brief', href: '/morning', icon: Sun },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-ultron-border bg-[#050508]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-black border border-ultron-red/50 shadow-glow-red group-hover:scale-105 transition-all duration-300">
            <div className="w-4 h-4 rounded-full bg-ultron-red animate-core-pulse shadow-glow-red" />
            <div className="absolute inset-0 rounded-lg border border-ultron-cyan/30 animate-spin-slow pointer-events-none" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-wider text-white group-hover:text-ultron-red transition-colors">
                ULTRON
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-ultron-red/20 text-ultron-red border border-ultron-red/40 font-mono font-semibold">
                v2.5
              </span>
            </div>
            <span className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SYSTEM ACTIVE
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-ultron-red/15 text-white border border-ultron-red/40 shadow-glow-red'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-ultron-red' : 'text-zinc-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Google Status & Profile */}
        <div className="flex items-center gap-3">
          {status === 'authenticated' && session?.user ? (
            <div className="flex items-center gap-2.5 bg-ultron-card border border-ultron-borderCyan/40 px-3 py-1.5 rounded-full text-xs">
              <div className="w-2 h-2 rounded-full bg-ultron-cyan animate-pulse shadow-glow-cyan" />
              <span className="text-zinc-300 font-medium hidden sm:inline">
                {session.user.name || 'Google Connected'}
              </span>
              <button
                onClick={() => signOut()}
                title="Disconnect Google"
                className="text-zinc-400 hover:text-ultron-red ml-1 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/google"
              className="flex items-center gap-2 bg-gradient-to-r from-ultron-red/20 to-ultron-card border border-ultron-border hover:border-ultron-red text-zinc-200 hover:text-white px-3 py-1.5 rounded-full text-xs font-medium transition-all shadow-glow-red"
            >
              <Radio className="w-3.5 h-3.5 text-ultron-red animate-pulse" />
              <span className="hidden sm:inline">Link Google Hub</span>
              <span className="sm:hidden">Google</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Bottom Tab Bar for PWA Experience */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#07070b]/95 border-t border-ultron-border/50 backdrop-blur-xl px-2 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-medium transition-all ${
                isActive ? 'text-ultron-red' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className={`p-1.5 rounded-md ${isActive ? 'bg-ultron-red/20 shadow-glow-red' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
