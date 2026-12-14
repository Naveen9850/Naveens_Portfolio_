import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StudioProject, StudioStory } from '@/components/studio/studio-story';
import { profile } from '@/content/profile';
import './studio.css';

export const metadata: Metadata = { title: 'Field Studio | Centered Portrait Preview', robots: { index: false, follow: false } };

export default function StudioPreview() {
  return <div className="field-studio">
    <header className="studio-top"><Link className="studio-mark" href="/" aria-label="NM. Current portfolio">NM<span>.</span></Link><nav aria-label="Portfolio links"><a href={profile.github}>GitHub <ArrowUpRight size={13} aria-hidden="true" /></a><a href={profile.linkedin}>LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a><a href={`mailto:${profile.email}`}>Contact <ArrowUpRight size={13} aria-hidden="true" /></a></nav></header>
    <StudioStory />
    <StudioProject />
    <footer className="studio-footer"><Link href="/">Current portfolio <ArrowUpRight size={14} aria-hidden="true" /></Link><a href="#studio-opening">Back to top</a></footer>
  </div>;
}
