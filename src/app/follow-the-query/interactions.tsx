'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUp, ArrowUpRight, BrainCircuit, Boxes, Cloud, Code2, Copy, Menu, Network, Users } from 'lucide-react';
import { portfolioSkillGroups } from '@/content/profile';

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

const skillIcons = [BrainCircuit, Code2, Boxes, Cloud, Network, Users];
const evidence = [
  [['Legal RAG', '/work/legal-rag'], ['PlantX', '/work/plantx']],
  [['Legal RAG', '/work/legal-rag'], ['Evently', '/work/evently']],
  [['Evently', '/work/evently'], ['PlantX', '/work/plantx']],
  [['PlantX deployment', '/work/plantx']],
  [['Plasmid internship', '#query-experience']],
  [['Innovation Club and Techie Brains', '#query-experience']],
] as const;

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
      const nav = header.current;
      const marker = Math.max((nav?.offsetHeight ?? 60) + 36, innerHeight * .4);
      const section = sections.findLast(node => node && node.getBoundingClientRect().top <= marker);
      setActive(section?.id ?? links[0][0]);
      if (nav) {
        nav.dataset.portScrolled = String(scrollY > 50);
        nav.dataset.portPast = String(scrollY > 400);
      }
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
        <nav className="port-desktop-nav" aria-label="Portfolio sections">
          {links.slice(1).map(([id, title]) => <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined}>{title}</a>)}
        </nav>
        <details className="query-mobile-menu" ref={menu}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
          onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }}>
          <summary><Menu size={17} aria-hidden="true" /><span>Sections</span></summary>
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
      <a className="query-scroll-top" href="#query-top" aria-label="Scroll to top"><ArrowUp size={20} aria-hidden="true" /></a>
    </header>
  );
}

export function Skills() {
  const [selected, setSelected] = useState(0);
  const group = portfolioSkillGroups[selected];
  return <>
    <ul className="query-skill-controls" aria-label="Skill groups">
      {portfolioSkillGroups.map((entry, index) => {
        const Icon = skillIcons[index];
        return <li key={entry.id}><button type="button" aria-pressed={selected === index} onClick={() => {
          setSelected(index);
          window.dispatchEvent(new CustomEvent(skillEvent, { detail: index }));
        }}><Icon size={16} aria-hidden="true" /> {entry.stationLabel}</button></li>;
      })}
    </ul>
    <div className="query-skill-evidence" aria-live="polite">
      <ul className="query-chips" aria-label={group.name}>{group.items.map(skill => <li key={skill}>{skill}</li>)}</ul>
      <div className="query-panel-links">{evidence[selected].map(([title, href]) =>
        <a key={href} href={href}>{title} <ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
    </div>
    <details className="query-skill-list">
      <summary>Read all skills</summary>
      <dl>{portfolioSkillGroups.map(entry => <div key={entry.id}><dt>{entry.name}</dt><dd>{entry.items.join(', ')}</dd></div>)}</dl>
    </details>
  </>;
}
