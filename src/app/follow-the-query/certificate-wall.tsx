'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Braces, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { credentials } from '@/content/profile';

const categories = ['All', ...new Set(credentials.map(item => item.category))];
const icons = [Braces, MessageCircle, ShieldCheck];

export function CertificateWall() {
  const [filter, setFilter] = useState('All');
  const [opened, setOpened] = useState<number | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const credential = opened === null ? undefined : credentials[opened];
  const hasDocuments = credentials.some(item => item.image || item.url);

  return <>
    <div className="port-certificate-filters" role="group" aria-label="Filter certificates">
      {categories.map(category => <button type="button" key={category} aria-pressed={category === filter}
        onClick={() => setFilter(category)}>{category}</button>)}
    </div>
    <ul className="port-grid port-plaque-grid">
      {credentials.map((item, index) => {
        const Icon = icons[index] ?? ShieldCheck;
        return <li key={item.title} hidden={filter !== 'All' && item.category !== filter} data-port-reveal
          className="port-glass port-plaque">
          <span className="port-icon"><Icon size={25} aria-hidden="true" /></span>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <span className="port-badge port-bright">{item.issuer ?? item.category}{item.year && ` · ${item.year}`}</span>
          {(item.image || item.url) && <button type="button" className="port-button" aria-haspopup="dialog" onClick={() => {
            setOpened(index);
            panel.current?.showModal();
          }}>View certificate</button>}
        </li>;
      })}
    </ul>
    {hasDocuments && <dialog className="query-dialog" ref={panel} aria-labelledby="query-credential-title">
      <div className="query-dialog-inner">
        <form method="dialog"><button className="query-dialog-close" aria-label="Close certificate"><X size={20} aria-hidden="true" /></button></form>
        <h3 id="query-credential-title">{credential?.title ?? 'Certificate'}</h3>
        {credential?.image && <Image {...credential.image} alt={`Certificate for ${credential.title}`} sizes="(max-width: 720px) 90vw, 640px" />}
        {credential?.url && <a href={credential.url}>View credential from the issuer</a>}
      </div>
    </dialog>}
  </>;
}
