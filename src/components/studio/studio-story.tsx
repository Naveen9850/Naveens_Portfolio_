'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '@/content/profile';

const Portrait = dynamic(() => import('./studio-canvas').then((module) => module.PortraitCanvas), { ssr: false });
const Workspace = dynamic(() => import('./studio-canvas').then((module) => module.WorkspaceCanvas), { ssr: false });
const announceFrame = () => window.dispatchEvent(new Event('studio-frame'));
let entrancePlayed = false;

export function StudioStory() {
  const stage = useRef<HTMLElement>(null);
  const aim = useRef<((x: number, y: number) => void) | null>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [portrait, setPortrait] = useState(false);
  const [workshop, setWorkshop] = useState(false);
  const [portraitReady, setPortraitReady] = useState(false);
  const [workshopReady, setWorkshopReady] = useState(false);
  const showPortrait = useCallback(() => setPortraitReady(true), []);
  const showWorkshop = useCallback(() => setWorkshopReady(true), []);
  const losePortrait = useCallback(() => { setPortraitReady(false); setPortrait(false); }, []);
  const loseWorkshop = useCallback(() => { setWorkshopReady(false); setWorkshop(false); }, []);

  useLayoutEffect(() => {
    const element = stage.current;
    const root = element?.closest<HTMLElement>('.field-studio');
    if (!element || !root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(root);

    media.add({
      all: 'all',
      animated: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 870px)',
      pointer: '(hover: hover) and (pointer: fine)',
    }, ({ conditions }) => {
      const { animated, desktop, pointer: finePointer } = conditions ?? {};
      if (!animated) {
        entrancePlayed = true;
        root.dataset.intro = 'ready';
        return;
      }

      const memory = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      const enable3D = Boolean(desktop && window.WebGL2RenderingContext && (memory.deviceMemory ?? 8) >= 4 &&
        !memory.connection?.saveData && !new URLSearchParams(location.search).has('still'));
      const names = Array.from(root.querySelectorAll('.studio-name span'));
      const portraitLayer = root.querySelector('.studio-portrait-entry');
      const controls = root.querySelectorAll('.studio-top nav a,.studio-hero-meta,.studio-controls a');
      let track: ScrollTrigger | undefined;
      let mounted = false;
      let stopAiming: (() => void) | undefined;
      let active = false;

      const startInteraction = () => {
        if (active) return;
        active = true;
        root.dataset.intro = 'ready';
        if (enable3D) setPortrait(true);
        if (finePointer) {
          const render = () => {
            element.style.setProperty('--subject-x', pointer.current.x.toFixed(3));
            element.style.setProperty('--subject-y', pointer.current.y.toFixed(3));
            announceFrame();
          };
          const moveX = gsap.quickTo(pointer.current, 'x', { duration: .4, ease: 'power4.out', onUpdate: render });
          const moveY = gsap.quickTo(pointer.current, 'y', { duration: .4, ease: 'power4.out', onUpdate: render });
          aim.current = (x, y) => { moveX(x); moveY(y); };
          stopAiming = () => { moveX.tween.kill(); moveY.tween.kill(); };
        }
        const update = (self: { progress: number }) => {
          progress.current = self.progress;
          element.style.setProperty('--cut-progress', self.progress.toFixed(4));
          if (!mounted && enable3D && self.progress > .29) { mounted = true; setWorkshop(true); }
          announceFrame();
        };
        track = ScrollTrigger.create({ trigger: element, start: 'top top', end: desktop ? 'bottom bottom' : 'bottom 24%', onUpdate: update, onRefresh: update });
        update(track);
      };

      if (desktop) element.classList.add('is-directed');
      const entrance = !entrancePlayed && window.scrollY < 40 && !location.hash && portraitLayer
        ? gsap.timeline({ defaults: { ease: 'power4.out' }, onStart: () => { entrancePlayed = true; }, onComplete: startInteraction })
          .fromTo(names, { x: (index: number) => (index === 0 ? -1 : 1) * innerWidth * 1.05 }, { x: 0, duration: .7, clearProps: 'transform' }, 0)
          .fromTo(portraitLayer, { y: Math.max(650, innerHeight) * 1.05 }, { y: 0, duration: .8, clearProps: 'transform' }, 1)
          .fromTo(element, { '--portrait-shadow': 0 }, { '--portrait-shadow': 1, duration: .4, clearProps: '--portrait-shadow' }, 1.4)
          .fromTo(controls, { y: 9, opacity: 0 }, { y: 0, opacity: 1, duration: .25, stagger: { amount: .15 }, clearProps: 'opacity,transform' }, 1.6)
        : null;

      if (entrance) root.dataset.intro = 'running';
      else { entrancePlayed = true; startInteraction(); }
      // Keyboard users can act immediately if focus reaches an entrance control.
      const revealOnFocus = () => entrance?.progress(1);
      root.addEventListener('focusin', revealOnFocus);
      return () => {
        root.removeEventListener('focusin', revealOnFocus);
        entrance?.kill();
        track?.kill();
        stopAiming?.();
        element.classList.remove('is-directed');
        element.style.removeProperty('--cut-progress');
        element.style.removeProperty('--subject-x');
        element.style.removeProperty('--subject-y');
        aim.current = null;
        pointer.current = { x: 0, y: 0 };
        progress.current = 0;
        // Keep ready flags together with the conditional WebGL mounts when preferences change.
        queueMicrotask(() => {
          if (element.isConnected && !element.classList.contains('is-directed')) {
            setPortrait(false); setWorkshop(false); setPortraitReady(false); setWorkshopReady(false);
          }
        });
      };
    });
    return () => media.revert();
  }, []);

  return <>
    <section id="studio-opening" className="studio-story" ref={stage} aria-labelledby="studio-name" onPointerMove={(event) => {
      if (event.pointerType === 'mouse') aim.current?.(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
    }} onPointerLeave={() => aim.current?.(0, 0)}>
      <div className="studio-stage">
        <div className="studio-ambient" aria-hidden="true" />
        <div className="studio-hero-meta"><span className="studio-key" /> AI &amp; Full Stack Engineer</div>
        <h1 id="studio-name" className="studio-name"><span>Naveen</span>{' '}<span>Mustipalli</span></h1>
        <div className="studio-portrait-motion" aria-hidden="true"><div className="studio-portrait-entry" data-portrait={portraitReady ? 'live' : 'still'}>
          <Image src="/media/studio/hero.webp" alt="" width={1000} height={1095} className="studio-photo" preload unoptimized />
          {portrait && <div className="studio-portrait-canvas"><Portrait pointer={pointer} progress={progress} onReady={showPortrait} onLost={losePortrait} /></div>}
        </div></div>
        <div className="studio-controls"><a className="studio-primary" href="#studio-work">Explore work <ArrowDown size={16} aria-hidden="true" /></a><a href={profile.resume} download>Résumé <ArrowDownToLine size={14} aria-hidden="true" /></a></div>
        <div className="studio-workspace" data-workspace={workshopReady ? 'live' : 'still'} aria-hidden="true">
          <Image src="/media/studio/field-studio.webp" alt="" width={1400} height={900} unoptimized />
          {workshop && <div className="studio-workspace-canvas"><Workspace pointer={pointer} progress={progress} onReady={showWorkshop} onLost={loseWorkshop} /></div>}
        </div>
        <div className="studio-workspace-copy" aria-hidden="true"><div className="studio-index"><span /> 02 / The workbench</div><p>How I work.</p><span>I build AI applications, production-minded APIs, and tools that make their reasoning visible.</span></div>
      </div>
    </section>
    <section className="studio-static-bench" aria-labelledby="studio-bench-title"><div className="studio-static-copy"><div className="studio-index"><span /> 02 / The workbench</div><h2 id="studio-bench-title">How I work.</h2><p>{profile.summary}</p></div><Image src="/media/studio/field-studio.webp" width={1400} height={900} alt="Original Blender workstation with the legal research and document analysis interfaces on two monitors" unoptimized /></section>
  </>;
}

export function StudioProject() {
  const [view,setView] = useState(0);
  const screens = [
    { label: 'Legal research', file: '/media/law-chat.webp', alt: 'The actual legal research interface' },
    { label: 'Document analysis', file: '/media/law-documents.webp', alt: 'The actual document analysis interface, with details redacted' },
    { label: 'Document intake', file: '/media/law-upload.webp', alt: 'The actual legal document intake interface' },
  ];
  const display = useRef<HTMLDivElement>(null);
  const exhibit = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = exhibit.current;
    if (!element) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const motion = gsap.matchMedia();
      motion.add('(min-width: 870px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(element, { '--exhibit-depth': 1 }, {
          '--exhibit-depth': 0, ease: 'none',
          scrollTrigger: { trigger: element, start: 'top 94%', end: 'top 18%', scrub: true },
        });
      });
      dispose = () => motion.revert();
    }).catch(() => {});
    return () => { cancelled = true; dispose?.(); };
  }, []);
  return <section id="studio-work" ref={exhibit} className="studio-project" aria-labelledby="studio-project-title">
    <div className="studio-project-head"><div className="studio-index"><span /> Featured project</div><h2 id="studio-project-title">Multi-Agent RAG</h2><p>Built for Indian law, the system retrieves legislation and uses it to build competing arguments with citations.</p><Link className="studio-primary" href="/work/legal-rag">Read the case study <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
    <div className="studio-project-visual" onPointerMove={(event) => {
      if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      display.current?.style.setProperty('--screen-x', `${((event.clientX-bounds.left)/bounds.width-.5)*8}deg`);
      display.current?.style.setProperty('--screen-y', `${((event.clientY-bounds.top)/bounds.height-.5)*-6}deg`);
    }} onPointerLeave={() => { display.current?.style.removeProperty('--screen-x'); display.current?.style.removeProperty('--screen-y'); }}>
      <div className="studio-project-frame"><div className="studio-project-display" ref={display}><div className="studio-screen-frame"><Image src={screens[view].file} alt={screens[view].alt} width={1540} height={744} unoptimized /></div><div className="studio-screen-neck" /><div className="studio-screen-base" /></div></div>
      <div className="studio-screen-controls" aria-label="Application views">{screens.map((screen,index) => <button key={screen.file} type="button" onClick={() => setView(index)} aria-pressed={index===view}>{screen.label}</button>)}</div>
    </div>
  </section>;
}
