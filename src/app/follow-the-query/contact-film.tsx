'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight, RotateCcw } from 'lucide-react';

const FilmCanvas = dynamic(() => import('./contact-film-canvas'), { ssr: false });
export type Gesture = 'Point' | 'Call' | 'Wave' | 'Celebrate';
export type ContactBeat = 'sleep' | 'wake' | 'walk' | 'jump' | 'land' | 'point';
export type ContactFrame = { gesture: Gesture | null; cue: number; replay: number };

const gestures: Partial<Record<string, Gesture>> = { Email: 'Point', Phone: 'Call', LinkedIn: 'Wave' };

class FilmBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function ContactFilm({ email }: { email: string }) {
  const element = useRef<HTMLDivElement>(null);
  const frame = useRef<ContactFrame>({ gesture: null, cue: 0, replay: 0 });
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reveal = useCallback(() => setReady(true), []);
  const fail = useCallback(() => { setFailed(true); setReady(false); }, []);
  const canStart = useCallback(() => {
    const section = element.current?.closest<HTMLElement>('#query-contact');
    return section?.dataset.portPhase === 'read' || (section?.dataset.portPhase === 'enter'
      && parseFloat(section.style.getPropertyValue('--port-panel-alpha')) >= .9);
  }, []);
  const showBeat = useCallback((beat: ContactBeat) => {
    const section = element.current?.closest<HTMLElement>('#query-contact');
    if (section && section.dataset.contactBeat !== beat) section.dataset.contactBeat = beat;
  }, []);
  const replay = () => {
    frame.current.replay += 1;
    frame.current.gesture = null;
    showBeat('sleep');
  };

  const gesture = useCallback((requested: Gesture) => {
    if (element.current?.closest<HTMLElement>('#query-contact')?.dataset.contactBeat !== 'point') return;
    frame.current.gesture = requested;
    frame.current.cue += 1;
  }, []);

  useEffect(() => {
    const stage = element.current;
    const section = stage?.closest<HTMLElement>('#query-contact');
    if (!stage || !section || failed) return;
    const preference = matchMedia('(prefers-reduced-motion: no-preference)');
    const connection = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection.connection?.saveData || new URLSearchParams(location.search).get('view') === 'still') return;
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && preference.matches) setEnabled(true);
    }, { rootMargin: '600px 0px' });
    const visibility = new IntersectionObserver(([entry]) => setActive(entry.intersectionRatio >= .65), { threshold: .65 });
    preload.observe(section);
    visibility.observe(stage);

    const clear = () => {
      setEnabled(false);
      setReady(false);
      delete section.dataset.contactBeat;
    };
    const match = () => {
      if (!preference.matches) clear();
      else { preload.unobserve(section); preload.observe(section); }
    };
    const contactGesture = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-contact-method]') : null;
      if (!link || (event instanceof PointerEvent && (event.pointerType === 'touch'
        || (event.relatedTarget instanceof Node && link.contains(event.relatedTarget))))) return;
      const requested = gestures[link.dataset.contactMethod ?? ''];
      if (requested) gesture(requested);
    };
    preference.addEventListener('change', match);
    section.addEventListener('pointerover', contactGesture);
    section.addEventListener('focusin', contactGesture);
    return () => {
      preload.disconnect();
      visibility.disconnect();
      preference.removeEventListener('change', match);
      section.removeEventListener('pointerover', contactGesture);
      section.removeEventListener('focusin', contactGesture);
      delete section.dataset.contactBeat;
    };
  }, [failed, gesture]);

  return <div ref={element} className="port-contact-film" data-film-ready={ready || undefined}>
    <div className="port-contact-film-title" aria-hidden="true"><em>Let’s</em> connect<span>.</span></div>
    {enabled && !failed && <FilmBoundary onFailure={fail}>
      <FilmCanvas frame={frame} active={active} canStart={canStart} showBeat={showBeat}
        onReady={reveal} onFailure={fail} onCelebrate={() => gesture('Celebrate')} />
    </FilmBoundary>}
    <span className="port-contact-sleep" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
    <a className="port-contact-film-mail" href={`mailto:${email}`} onFocus={() => gesture('Point')}
      onPointerEnter={() => gesture('Point')}><span>Email me <ArrowUpRight size={14} aria-hidden="true" /></span></a>
    {ready && <button className="port-contact-replay" type="button" onClick={replay}><RotateCcw size={14} aria-hidden="true" /> Replay</button>}
  </div>;
}
