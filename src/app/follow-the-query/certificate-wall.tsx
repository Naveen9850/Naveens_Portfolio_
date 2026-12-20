'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Award, X } from 'lucide-react';
import { credentials } from '@/content/profile';

const categories = ['All', ...new Set(credentials.map(item => item.category))];

export function CertificateWall() {
  const [filter, setFilter] = useState('All');
  const [opened, setOpened] = useState<number | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const credential = opened === null ? undefined : credentials[opened];

  return <>
    <div className="query-certificate-filters" role="group" aria-label="Filter certificates">
      {categories.map(category => <button type="button" key={category} aria-pressed={category === filter}
        onClick={() => setFilter(category)}>{category}</button>)}
    </div>
    <ul className="query-certificate-wall">
      {credentials.map((item, index) => (
        <li key={item.title} hidden={filter !== 'All' && item.category !== filter}>
          <details className="query-plaque">
            <summary>
              <Award size={27} aria-hidden="true" />
              <strong>{item.title}</strong>
              <span>{item.issuer ?? 'Issuer pending'} · {item.year ?? 'Year pending'}</span>
            </summary>
            <p>{item.description}</p>
            {(item.image || item.url) && <button type="button" aria-haspopup="dialog" onClick={() => {
              setOpened(index);
              panel.current?.showModal();
            }}>View certificate</button>}
            {!item.image && !item.url && <small>Credential file pending</small>}
          </details>
        </li>
      ))}
    </ul>
    <dialog className="query-dialog" ref={panel} aria-labelledby="query-credential-title">
      <div className="query-dialog-inner">
        <form method="dialog"><button className="query-dialog-close" aria-label="Close certificate"><X size={20} aria-hidden="true" /></button></form>
        <h3 id="query-credential-title">{credential?.title ?? 'Certificate'}</h3>
        {credential?.image && <Image {...credential.image} alt={`Certificate for ${credential.title}`} sizes="(max-width: 720px) 90vw, 640px" />}
        {credential?.url && <a href={credential.url}>View credential from the issuer</a>}
      </div>
    </dialog>
  </>;
}
