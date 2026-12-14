'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Braces, ChevronRight, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { projects } from '@/content/projects';
import { signalEdges, signalNodes } from './signal';

const caseStudy = projects[0];
const views = ['Legal research', 'Document analysis', 'Document intake'];

export function SignalShowcase() {
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const identifiers = useId();
  const reduced = useReducedMotion();
  const node = signalNodes[selected];

  useEffect(() => {
    const element = panel.current;
    if (!element || reduced || !matchMedia('(min-width: 900px)').matches) return;
    let destroy: (() => void) | undefined;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([module, { ScrollTrigger }]) => {
        if (cancelled) return;
        module.gsap.registerPlugin(ScrollTrigger);
        const target = element.querySelector('.identity-display-object');
        if (!target) return;
        const context = module.gsap.context(() => {
          module.gsap.fromTo(target, { '--screen-turn': '-12deg', '--screen-lift': '54px' }, {
            '--screen-turn': '0deg', '--screen-lift': '0px', ease: 'none',
            scrollTrigger: { trigger: element, start: 'top 95%', end: 'top 26%', scrub: true },
          });
        }, element);
        destroy = () => context.revert();
      }).catch(() => {});
    }, { rootMargin: '150px' });
    observer.observe(element);
    return () => { cancelled = true; observer.disconnect(); destroy?.(); };
  }, [reduced]);

  function chooseTab(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const key = event.key;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const next = key === 'Home' ? 0 : key === 'End' ? views.length - 1 : (current + views.length + (key === 'ArrowLeft' ? -1 : 1)) % views.length;
    setView(next);
    tabs.current[next]?.focus();
  }

  return (
    <article id="signal-architecture" className="signal-showcase" aria-labelledby="signal-heading">
      <div className="identity-wrap">
        <div className="signal-title">
          <div className="identity-kicker"><span /> Flagship project / AI engineering</div>
          <h2 id="signal-heading">The reasoning<br /><em>network.</em></h2>
          <p>Multi-Agent RAG for Indian Law. Trace how a legal question becomes retrieved evidence, competing arguments, and a cited response.</p>
        </div>
        <div className="signal-board">
          <div className="signal-network" aria-label="Explore the architecture">
            <svg viewBox="0 0 1000 440" preserveAspectRatio="none" fill="none" aria-hidden="true">
              {signalEdges.map(([from, to]) => {
                const a = signalNodes[from].diagram;
                const b = signalNodes[to].diagram;
                const mid = (a[0] + b[0]) * 5;
                const d = `M${a[0] * 10} ${a[1] * 4.4} C${mid} ${a[1] * 4.4} ${mid} ${b[1] * 4.4} ${b[0] * 10} ${b[1] * 4.4}`;
                return <g key={`${from}-${to}`}><path className={to === selected || from === selected ? 'is-lit' : ''} d={d} /><path className="signal-wire-pulse" pathLength="1" d={d} /></g>;
              })}
            </svg>
            {signalNodes.map((item, index) => <button type="button" key={item.title} aria-pressed={selected === index} onClick={() => setSelected(index)} onFocus={() => setSelected(index)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setSelected(index); }} className="signal-network-node" style={{ '--node-x': `${item.diagram[0]}%`, '--node-y': `${item.diagram[1]}%` } as React.CSSProperties}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{item.title}</span>
            </button>)}
          </div>
          <div className="signal-node-detail" aria-live="polite">
            <div className="identity-kicker"><Braces size={15} aria-hidden="true" /> {node.role}</div>
            <h3>{node.title}</h3><p>{node.description}</p>
            <button type="button" className="identity-secondary" onClick={() => setSelected((selected + 1) % signalNodes.length)}>Next node <ChevronRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="identity-display" ref={panel} id="signal-project">
          <div className="identity-display-copy">
            <div className="identity-kicker"><span /> Inside the application</div>
            <h3>From graph<br />to <em>interface.</em></h3>
            <p>Ask about Indian law, inspect source material, or follow a debate. Explore the real application screens used in the case study.</p>
            <Link href="/work/legal-rag" className="identity-button">Read the case study <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="identity-display-object">
            <div className="identity-display-bezel">
              <div className="identity-window-chrome"><i /><i /><i /><span>Legal Intelligence Platform</span><ExternalLink size={13} aria-hidden="true" /></div>
              <div className="identity-window-screen" role="tabpanel" id={`${identifiers}-screen`} tabIndex={0} aria-labelledby={`${identifiers}-view-${view}`}>
                {caseStudy.images.map((screen, index) => <motion.div key={screen.src} className="identity-screen-layer" data-active={view === index ? 'true' : 'false'} aria-hidden={view !== index} initial={false} animate={{ opacity: view === index ? 1 : 0 }} transition={{ duration: reduced ? 0 : .22 }}>
                  <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} unoptimized />
                </motion.div>)}
              </div>
            </div>
            <div role="tablist" aria-label="Legal RAG screenshots" className="identity-display-tabs">
              {views.map((label, index) => <button ref={(element) => { tabs.current[index] = element; }} type="button" key={label} id={`${identifiers}-view-${index}`} role="tab" aria-selected={view === index} aria-controls={`${identifiers}-screen`} tabIndex={view === index ? 0 : -1} onKeyDown={(event) => chooseTab(event, index)} onClick={() => setView(index)}>{label}</button>)}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
