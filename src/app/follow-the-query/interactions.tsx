'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUp, ArrowUpRight, BrainCircuit, Boxes, Cloud, Code2, Copy, Menu, Network, Users } from 'lucide-react';
import { PortChips } from './port-frame';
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
    const chapters = page?.querySelector('.query-chapters');
    let pending = 0;
    const update = () => {
      pending = 0;
      const nav = header.current;
      const marker = Math.max((nav?.offsetHeight ?? 60) + 36, innerHeight * .4);
      const section = chapters?.hasAttribute('data-port-cinema')
        ? sections.findLast(node => node?.dataset.portPhase && node.dataset.portPhase !== 'before')
        : sections.findLast(node => node && node.getBoundingClientRect().top <= marker);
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
    <>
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
    </header>
    <a className="query-scroll-top" href="#query-top" aria-label="Scroll to top"><ArrowUp size={20} aria-hidden="true" /></a>
    </>
  );
}

const skillLabels = [
  { title: 'AI & ML', category: 'Artificial intelligence', level: 'Advanced' },
  { title: 'Languages', category: 'Programming', level: 'Proficient' },
  { title: 'Frameworks', category: 'Tools & libraries', level: 'Advanced' },
  { title: 'Cloud & DevOps', category: 'Cloud engineering', level: 'Proficient' },
  { title: 'Blockchain', category: 'Web3 development', level: 'Proficient' },
  { title: 'Soft Skills', category: 'Leadership & teamwork', level: 'Strong' },
] as const;

export function Skills() {
  const [selected, setSelected] = useState(0);
  return <div className="port-grid port-skills-grid" aria-label="Skill groups">
    {portfolioSkillGroups.map((group, index) => {
      const Icon = skillIcons[index];
      const label = skillLabels[index];
      return <article className="port-glass port-skill-card" key={group.id} data-port-tilt
        data-selected={selected === index ? 'true' : undefined}>
        <header>
          <span className="port-icon"><Icon size={23} aria-hidden="true" /></span>
          <div>
            <h3><button type="button" aria-pressed={selected === index} onClick={() => {
              setSelected(index);
              window.dispatchEvent(new CustomEvent(skillEvent, { detail: index }));
            }}>{label.title}</button></h3>
            <p className="port-meta">{label.category}</p>
          </div>
        </header>
        <PortChips items={group.items} />
        <span className={`port-badge ${label.level !== 'Proficient' ? 'port-bright' : ''}`}>{label.level}</span>
        <div className="port-skill-evidence">{evidence[index].map(([title, href]) =>
          <a key={href} href={href}>{title} <ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
      </article>;
    })}
  </div>;
}
