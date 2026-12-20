'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, Copy } from 'lucide-react';

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState('');
  return <>
    <button type="button" className="query-copy-email" onClick={async () => {
      try {
        await navigator.clipboard.writeText(email);
        setMessage('Email copied');
      } catch {
        setMessage('Select the email address to copy it.');
      }
    }}><Copy size={16} aria-hidden="true" /> Copy email</button>
    <span className="query-copy-message" role="status">{message}</span>
  </>;
}

const groups = [
  { label: 'AI/ML', skills: 'RAG, LangGraph, LangChain, PyTorch, QLoRA', proof: 'Legal RAG and PlantX', link: '#query-work' },
  { label: 'Languages', skills: 'Python, JavaScript, Java, SQL, Solidity', proof: 'Legal RAG and Evently', link: '#query-work' },
  { label: 'Frameworks', skills: 'React, Next.js, FastAPI, SQLAlchemy', proof: 'Evently and PlantX', link: '#query-work' },
  { label: 'Cloud', skills: 'Vercel, AWS, Google Colab, Docker and Kubernetes basics', proof: 'PlantX deployment', link: '#query-work' },
  { label: 'Blockchain', skills: 'Solidity, Remix, MetaMask', proof: 'Plasmid internship', link: '#query-experience' },
  { label: 'Soft Skills', skills: 'Leadership and technical coordination', proof: 'Innovation Club and Techie Brains', link: '#query-experience' },
];

export const skillEvent = 'query:skill';

export function QueryNavigation({ links, resume }: { links: readonly (readonly [string, string])[]; resume: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const header = useRef<HTMLElement>(null);
  const [active, setActive] = useState(links[0][0]);
  const current = links.find(([id]) => id === active)?.[1];
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    const page = sections[0];
    let pending = 0;
    const update = () => {
      pending = 0;
      const marker = (header.current?.offsetHeight ?? 60) + 36;
      const section = sections.findLast(node => node && node.getBoundingClientRect().top <= marker);
      setActive(section?.id ?? links[0][0]);
      if (page) {
        const distance = page.offsetHeight - window.innerHeight;
        header.current?.style.setProperty('--query-page-progress', String(distance > 0 ? Math.min(1, scrollY / distance) : 0));
      }
    };
    const requestUpdate = () => { if (!pending) pending = requestAnimationFrame(update); };
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    const observer = new ResizeObserver(requestUpdate);
    if (page) observer.observe(page);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [links]);

  return (
    <header className="query-nav" ref={header}>
      <a className="query-monogram" href="#query-top" aria-label="NM. Back to top">NM<span>.</span></a>
      <span className="query-nav-current">{current}</span>
      <div className="query-nav-actions">
        <a className="query-nav-work" href="#query-work" aria-current={active === 'query-work' ? 'location' : undefined}>Projects</a>
        <details className="query-mobile-menu" ref={menu}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
          onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }}>
          <summary>Sections</summary>
          <nav aria-label="Portfolio sections">
            {links.map(([id, title]) => (
              <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined}
                onClick={() => { if (menu.current) menu.current.open = false; }}>{title}</a>
            ))}
          </nav>
        </details>
        <a className="query-nav-resume" href={resume} download>Résumé <ArrowDownToLine size={15} aria-hidden="true" /></a>
      </div>
      <span className="query-page-progress" aria-hidden="true" />
    </header>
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
