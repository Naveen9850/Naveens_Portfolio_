'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const groups = [
  { label: 'AI/ML', skills: 'RAG, LangGraph, LangChain, PyTorch, QLoRA', proof: 'Legal RAG and PlantX', link: '#query-work' },
  { label: 'Languages', skills: 'Python, JavaScript, Java, SQL, Solidity', proof: 'Legal RAG and Evently', link: '#query-work' },
  { label: 'Frameworks', skills: 'React, Next.js, FastAPI, SQLAlchemy', proof: 'Evently and PlantX', link: '#query-work' },
  { label: 'Cloud', skills: 'Vercel, AWS, Google Colab, Docker and Kubernetes basics', proof: 'PlantX deployment', link: '#query-work' },
  { label: 'Blockchain', skills: 'Solidity, Remix, MetaMask', proof: 'Plasmid internship', link: '#query-experience' },
  { label: 'Soft Skills', skills: 'Leadership and technical coordination', proof: 'Innovation Club and Techie Brains', link: '#query-experience' },
];

export const skillEvent = 'query:skill';

export function MobileNavigation({ links, resume }: { links: readonly (readonly [string, string])[]; resume: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <details className="query-mobile-menu" ref={menu}>
      <summary>Sections</summary>
      <nav aria-label="Portfolio sections">
        {links.map(([id, title]) => (
          <a href={`#${id}`} key={id} onClick={() => { if (menu.current) menu.current.open = false; }}>{title}</a>
        ))}
        <a href={resume} download>Résumé</a>
      </nav>
    </details>
  );
}

export function Skills() {
  const [selected, setSelected] = useState(0);
  const group = groups[selected];
  return (
    <>
      <ul className="query-skill-controls" aria-label="Skill groups">
        {groups.map((entry, index) => (
          <li key={entry.label}><button type="button" aria-pressed={selected === index} onClick={() => {
            setSelected(index);
            window.dispatchEvent(new CustomEvent(skillEvent, { detail: index }));
          }}>{entry.label}</button></li>
        ))}
      </ul>
      <div className="query-skill-evidence" aria-live="polite">
        <p>{group.skills}</p>
        <a href={group.link}>{group.proof} <ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>
      <details className="query-skill-list">
        <summary>Read all skills</summary>
        <dl>{groups.map(entry => <div key={entry.label}><dt>{entry.label}</dt><dd>{entry.skills}</dd></div>)}</dl>
      </details>
    </>
  );
}

export function OpenProject({ href, name }: { href: string; name: string }) {
  const gesture = useRef<{ x: number; y: number; scroll: number; cancelled: boolean } | null>(null);
  return (
    <a href={href} className="query-project-link" target="_blank" rel="noopener noreferrer"
      aria-label={`Open project · ${name} (new tab)`}
      onPointerDown={event => { gesture.current = { x: event.clientX, y: event.clientY, scroll: scrollY, cancelled: false }; }}
      onPointerMove={event => {
        const start = gesture.current;
        if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 7) start.cancelled = true;
      }}
      onPointerCancel={() => { if (gesture.current) gesture.current.cancelled = true; }}
      onClick={event => {
        const start = gesture.current;
        if (event.detail > 0 && start && (start.cancelled || Math.abs(start.scroll - scrollY) > 5)) event.preventDefault();
        gesture.current = null;
      }}>
      Open project <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
