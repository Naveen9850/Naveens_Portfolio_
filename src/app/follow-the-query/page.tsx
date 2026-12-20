import type { Metadata } from 'next';
import { ArrowDown } from 'lucide-react';
import { profile } from '@/content/profile';
import { Opening } from './opening';
import { chapterLinks, Chapters } from './chapters';
import { MobileNavigation } from './interactions';
import './query.css';

export const metadata: Metadata = {
  title: 'Follow the Query',
  robots: { index: false, follow: false },
};

export default function FollowTheQuery() {
  return (
    <div className="query-page" id="query-top">
      <header className="query-nav">
        <a className="query-monogram" href="#query-top" aria-label="NM. Back to top">NM<span>.</span></a>
        <nav className="query-desktop-nav" aria-label="Portfolio sections">
          {chapterLinks.map(([id, label]) => <a href={`#${id}`} key={id}>{label}</a>)}
          <a href={profile.resume} download>Résumé</a>
        </nav>
        <MobileNavigation links={chapterLinks} resume={profile.resume} />
      </header>
      <Opening chapters={<Chapters />}>
        <div className="query-hero-copy">
          <p className="query-role">{profile.role}</p>
          <h1 className="query-name" id="query-name">
            <span className="query-name-given"><b>Naveen</b></span>{' '}
            <span className="query-name-family"><b>Mustipalli</b></span>
          </h1>
        </div>
        <div className="query-actions">
          <a href="#query-work">Explore work <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </Opening>
    </div>
  );
}
