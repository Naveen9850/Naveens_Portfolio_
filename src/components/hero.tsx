'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { profile } from '@/content/profile';
import { Monogram } from './brand';

const Sculpture = dynamic(() => import('./sculpture'), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const visible = useRef(true);
  const paused = useRef(false);
  const [stage, setStage] = useState<'poster' | 'available' | 'loading' | 'ready'>('poster');
  const onReady = useCallback(() => setStage('ready'), []);
  const onLost = useCallback(() => setStage('poster'), []);
  const engage = useCallback(() => {
    if (!paused.current) setStage((state) => state === 'available' ? 'loading' : state);
  }, []);

  function toggleScene() {
    if (stage === 'loading') return;
    paused.current = stage === 'ready';
    setStage(paused.current ? 'available' : 'loading');
  }

  useEffect(() => {
    const element = root.current;
    const container = visual.current;
    if (!element || !container) return;
    const allowed = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    const motion = matchMedia('(min-width: 760px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let disposed = false;
    let kill: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; }, { rootMargin: '160px' });
    observer.observe(element);
    const engageDuringHero = () => {
      if (visible.current && window.scrollY > 18 && window.scrollY < 220) engage();
    };
    const configure = () => {
      cancelAnimationFrame(frame);
      kill?.();
      progress.current = 0;
      element.style.removeProperty('--sculpture-scroll');
      setStage('poster');
      if (!motion.matches) return;
      const armMotion = () => {
        Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, scrollModule]) => {
          if (disposed || !motion.matches) return;
          const gsap = gsapModule.gsap;
          const ScrollTrigger = scrollModule.ScrollTrigger;
          gsap.registerPlugin(ScrollTrigger);
          kill?.();
          const update = (trigger: { progress: number }) => {
            progress.current = trigger.progress;
            element.style.setProperty('--sculpture-scroll', trigger.progress.toFixed(4));
          };
          const trigger = ScrollTrigger.create({
            trigger: element, start: 'top top', end: 'bottom 28%', onUpdate: update, onRefresh: update,
          });
          update(trigger);
          kill = () => trigger.kill();
        }).catch(() => {});
      };
      if (window.scrollY > 0) armMotion();
      else {
        window.addEventListener('scroll', armMotion, { once: true, passive: true });
        kill = () => window.removeEventListener('scroll', armMotion);
      }
      const lightweight = (navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } });
      const capable = (!lightweight.deviceMemory || lightweight.deviceMemory >= 4) && !lightweight.connection?.saveData;
      if (allowed.matches && capable && window.WebGL2RenderingContext && !location.search.includes('poster=1')) {
        frame = requestAnimationFrame(() => setStage('available'));
      }
    };
    configure();
    allowed.addEventListener('change', configure);
    motion.addEventListener('change', configure);
    window.addEventListener('scroll', engageDuringHero, { passive: true });
    container.addEventListener('signal-context-lost', onLost);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      kill?.();
      observer.disconnect();
      allowed.removeEventListener('change', configure);
      motion.removeEventListener('change', configure);
      window.removeEventListener('scroll', engageDuringHero);
      container.removeEventListener('signal-context-lost', onLost);
    };
  }, [engage, onLost]);

  return (
    <section className="hero" ref={root} id="top" aria-labelledby="hero-title">
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <div className="hero-identity"><span className="signal-dot" /> <span>{profile.role}</span></div>
          <h1 id="hero-title">Building<br />intelligent<br /><em>systems.</em></h1>
          <p className="hero-intro">I’m Naveen Mustipalli. I build AI applications, reliable backends, and thoughtful software for the web.</p>
          <div className="hero-actions">
            <a className="button button-light" href="#work">Explore my work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className="button button-link" href={profile.resume} download>Résumé <ArrowDownToLine size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <div ref={visual} className={`hero-art art-${stage}`} data-render={stage}>
          <div className="instrument-grid" aria-hidden="true" />
          <svg className="signal-trace" viewBox="0 0 750 675" fill="none" aria-hidden="true">
            <path d="M18 439H132L182 388H397L480 471H581L649 539H730M394 388L458 324H540L600 265H710M394 388L330 324H86" pathLength="1" />
            <circle cx="394" cy="388" r="5" /><circle cx="710" cy="265" r="3" /><circle cx="730" cy="539" r="3" />
          </svg>
          <div className="hero-object" onPointerEnter={(event) => { if (event.pointerType === 'mouse') engage(); }}>
            <Image className="hero-poster" src="/media/signal-core.webp" width={1000} height={950} alt="Signal Core, a sculpted titanium ribbon assembly around a faceted kernel" preload unoptimized draggable={false} />
            {(stage === 'loading' || stage === 'ready') && <div className="hero-canvas" aria-hidden="true"><SceneBoundary onError={onLost}><Sculpture progress={progress} visible={visible} onReady={onReady} /></SceneBoundary></div>}
          </div>
          {stage !== 'poster' && <button className="scene-toggle" type="button" aria-disabled={stage === 'loading' || undefined} onClick={toggleScene}>
            {stage === 'loading' ? <><Monogram /><span role="status">Loading 3D scene</span></> : <>{stage === 'ready' ? 'Show still image' : 'View live 3D'} <ArrowUpRight size={14} aria-hidden="true" /></>}
          </button>}
          <a href="#architecture-home" className="object-caption"><span>Signal Core</span><span>Trace the RAG workflow <ArrowDown size={11} aria-hidden="true" /></span></a>
        </div>
        <div className="hero-index">
          <a href="#work" className="hero-next">Selected work <ArrowDown size={14} aria-hidden="true" /></a>
          <span>Beyond the Interface</span>
          <div className="hero-socials">
            <a href={profile.github} aria-label="GitHub"><Github size={17} aria-hidden="true" /></a>
            <a href={profile.linkedin} aria-label="LinkedIn"><Linkedin size={17} aria-hidden="true" /></a>
            <a href="#contact" aria-label="Contact Naveen"><ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
