import type { Metadata } from 'next';
import { ArrowDown } from 'lucide-react';
import { profile } from '@/content/profile';
import { Opening } from './opening';
import { chapterLinks, Chapters } from './chapters';
import { QueryNavigation } from './interactions';
import './query.css';
import './redesign.css';

export const metadata: Metadata = {
  title: 'Follow the Query',
  robots: { index: false, follow: false },
};

export default function FollowTheQuery() {
  return (
    <div className="query-page" id="query-top">
      <QueryNavigation links={chapterLinks} resume={profile.resume} />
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
