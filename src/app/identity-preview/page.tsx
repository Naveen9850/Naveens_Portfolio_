import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Monogram } from '@/components/brand';
import { IdentitySequence } from '@/components/identity/identity-sequence';
import { SignalShowcase } from '@/components/identity/signal-showcase';
import { profile } from '@/content/profile';
import './identity.css';

export const metadata: Metadata = {
  title: 'Identity Lab — Redesign Preview',
  description: 'A local creative proof of concept for Naveen Mustipalli’s engineering portfolio.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/identity-preview' },
};

export default function IdentityPreview() {
  return <div className="identity-lab">
    <header className="identity-topbar">
      <div className="identity-wrap">
        <a href="#identity-top" className="identity-logo" aria-label="Identity Lab overview"><Monogram /><span>Identity Lab</span></a>
        <nav aria-label="Redesign preview"><a href="#signal-architecture">The system</a><a href="#signal-project">The interface</a></nav>
        <Link href="/" className="identity-return"><ArrowLeft size={14} aria-hidden="true" /> Current portfolio</Link>
      </div>
    </header>
    <IdentitySequence />
    <SignalShowcase />
    <footer className="identity-footer">
      <div className="identity-wrap"><span>Naveen Mustipalli</span><a href={`mailto:${profile.email}`}>Contact <ArrowUpRight size={16} aria-hidden="true" /></a><Link href="/">Current portfolio <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
    </footer>
  </div>;
}
