import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StudioProject, StudioStory } from '@/components/studio/studio-story';
import { StudioExhibits } from '@/components/studio/studio-exhibits';
import { profile } from '@/content/profile';
import './studio.css';

export const metadata: Metadata = { title: 'Field Studio | Centered Portrait Preview', robots: { index: false, follow: false } };

// Reserve the opening pose before hydration while leaving the server-rendered page usable without JS.
const prepareEntrance = `(() => {
  const studio = document.currentScript?.parentElement;
  if (!studio || location.hash || scrollY >= 40 || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  studio.dataset.intro = 'pending';
  setTimeout(() => { if (studio.dataset.intro === 'pending') delete studio.dataset.intro; }, 3000);
})();`;

export default function StudioPreview() {
  return <div className="field-studio" suppressHydrationWarning>
    <script dangerouslySetInnerHTML={{ __html: prepareEntrance }} />
    <header className="studio-top"><Link className="studio-mark" href="/" aria-label="NM. Current portfolio">NM<span>.</span></Link><nav aria-label="Portfolio links"><a href={profile.github}>GitHub <ArrowUpRight size={13} aria-hidden="true" /></a><a href={profile.linkedin}>LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a><a href={`mailto:${profile.email}`}>Contact <ArrowUpRight size={13} aria-hidden="true" /></a></nav></header>
    <StudioStory />
    <StudioProject />
    <StudioExhibits />
    <footer className="studio-footer"><Link href="/">Current portfolio <ArrowUpRight size={14} aria-hidden="true" /></Link><a href="#studio-opening">Back to top</a></footer>
  </div>;
}
