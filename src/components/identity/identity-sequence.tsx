'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { profile } from '@/content/profile';
import { signalEdges, signalNodes } from './signal';

const Scene = dynamic(() => import('./signal-scene'), { ssr: false });

class SceneFallback extends Component<{ children: ReactNode; onLost: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onLost(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const sequence = [
  { counter: '01', title: 'Signal origin' },
  { counter: '02', title: 'Signal in motion' },
  { counter: '03', title: 'The reasoning network' },
] as const;

export function IdentitySequence() {
  const stage = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const cursor = useRef({ x: 0, y: 0 });
  const visible = useRef(true);
  const [enabled, setEnabled] = useState(false);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [selected, setSelected] = useState(0);
  const onReady = useCallback(() => setLive(true), []);
  const onLost = useCallback(() => { setLive(false); setEnabled(false); }, []);

  useEffect(() => {
    const section = stage.current;
    if (!section) return;
    const settings = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    let stop: (() => void) | undefined;
    let timer = 0;
    let revision = 0;
    const observer = new IntersectionObserver(([event]) => { visible.current = event.isIntersecting; });
    observer.observe(section);

    function sync() {
      if (!section) return;
      const turn = ++revision;
      stop?.();
      window.clearTimeout(timer);
      progress.current = 0;
      section.style.setProperty('--signal-progress', '0');
      section.classList.remove('is-sequenced');
      setEnabled(false);
      setLive(false);
      setInspecting(false);
      if (!settings.matches || paused) return;

      section.classList.add('is-sequenced');
      const reduceData = (navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number });
      if (window.WebGL2RenderingContext && !reduceData.connection?.saveData && (reduceData.deviceMemory ?? 8) >= 4 && !new URLSearchParams(location.search).has('still')) {
        timer = window.setTimeout(() => { if (turn === revision && visible.current) setEnabled(true); }, 290);
      }

      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsap, { ScrollTrigger }]) => {
        if (turn !== revision || !section) return;
        gsap.gsap.registerPlugin(ScrollTrigger);
        let graphOpen = false;
        const update = (track: { progress: number }) => {
          progress.current = track.progress;
          section.style.setProperty('--signal-progress', track.progress.toFixed(4));
          const next = track.progress > .59 && track.progress < .85;
          if (next !== graphOpen) { graphOpen = next; setInspecting(next); }
        };
        const track = ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update });
        update(track);
        stop = () => track.kill();
      }).catch(() => {});
    }

    sync();
    settings.addEventListener('change', sync);
    return () => {
      revision++;
      stop?.();
      window.clearTimeout(timer);
      observer.disconnect();
      settings.removeEventListener('change', sync);
    };
  }, [paused]);

  return (
    <section className="identity-sequence" id="identity-top" ref={stage} aria-labelledby="identity-name" onPointerMove={(event) => {
      if (event.pointerType !== 'mouse' || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const element = stage.current;
      if (!element) return;
      const view = element.querySelector('.identity-sticky')?.getBoundingClientRect();
      if (!view) return;
      cursor.current = { x: Math.max(-1, Math.min(1, (event.clientX - view.left) / view.width * 2 - 1)), y: Math.max(-1, Math.min(1, .5 - (event.clientY - view.top) / view.height)) };
      element.style.setProperty('--portrait-x', cursor.current.x.toFixed(4));
      element.style.setProperty('--portrait-y', cursor.current.y.toFixed(4));
    }}>
      <div className="identity-sticky">
        <div className="identity-grid" aria-hidden="true" />
        <div className="identity-visual" data-scene={live ? 'live' : 'still'} aria-hidden="true">
          <div className="identity-halo" />
          <svg viewBox="0 0 680 690" className="identity-reticle" fill="none">
            <circle cx="357" cy="325" r="258" /><circle cx="357" cy="325" r="280" strokeDasharray="1 9" />
            <path d="M77 325h560M357 46v560M26 145h77m-77 0v-37m614 399h-68m68 0v41M77 112h54l44 44M632 191h-50l-49 54M36 515h78l59-57M656 535h-94l-50-52" />
            <circle cx="77" cy="325" r="4" /><circle cx="637" cy="325" r="4" /><circle cx="357" cy="46" r="3" />
          </svg>
          <Image className="identity-portrait" src="/media/identity/portrait.webp" width={816} height={979} alt="" preload unoptimized draggable={false} />
          <svg viewBox="0 0 680 690" className="identity-pathways" fill="none">
            <path pathLength="1" d="M341 324 258 269H195L139 216H60M341 324H455l68-65h92M341 324 444 407h77l81 71h61M341 324 264 414H204l-95 91H32M341 324V139l47-48h94M341 324v139l45 49v78" />
            <circle cx="341" cy="324" r="6" /><circle cx="615" cy="259" r="4" /><circle cx="602" cy="478" r="4" />
          </svg>
          <svg viewBox="0 0 1000 440" className="identity-graph-still" fill="none">
            {signalEdges.map(([from, to]) => {const p = signalNodes[from].diagram; const q = signalNodes[to].diagram; const mid = (p[0] + q[0]) * 5; return <path key={`${from}-${to}`} d={`M${p[0] * 10} ${p[1] * 4.4} C${mid} ${p[1] * 4.4} ${mid} ${q[1] * 4.4} ${q[0] * 10} ${q[1] * 4.4}`} />;})}
            {signalNodes.map(({ diagram, title }) => <g key={title} transform={`translate(${diagram[0] * 10} ${diagram[1] * 4.4})`}><circle r="17" /><circle r="5" /><text x="0" y="34" textAnchor="middle">{title}</text></g>)}
          </svg>
          {enabled && <div className="identity-canvas"><SceneFallback onLost={onLost}><Scene progress={progress} cursor={cursor} visible={visible} onReady={onReady} onLost={onLost} selected={selected} onSelect={setSelected} /></SceneFallback></div>}
          <div className="identity-scene-interface">
            <div><i /><i /><i /><span>Legal Intelligence Platform</span></div>
            <Image src="/media/law-chat.webp" width={1540} height={744} alt="" sizes="(min-width: 900px) 56vw, 0px" unoptimized />
          </div>
        </div>
        <div className="identity-intro">
          <div className="identity-kicker"><span /> AI &amp; Full Stack Engineer</div>
          <h1 id="identity-name"><span>Naveen</span><span>Mustipalli<span className="identity-dot">.</span></span></h1>
          <p>I build AI systems that reason, and software built to hold up when it matters.</p>
        </div>
        <div className="identity-narration identity-narration-trace" aria-hidden="true">
          <div className="identity-kicker"><span /> 02 / Signal in motion</div>
          <div className="identity-narration-title">Follow the <em>signal.</em></div>
          <p>A question leaves the interface. It becomes a search for evidence, then a conversation between agents.</p>
        </div>
        <div className="identity-narration identity-narration-network" aria-hidden="true">
          <div className="identity-kicker"><span /> 03 / Multi-agent intelligence</div>
          <div className="identity-narration-title">From question<br />to <em>citation.</em></div>
          <p>One path branches into opposing arguments, then resolves into a reviewable response.</p>
        </div>
        {inspecting && <div className="identity-inspector" aria-label="Explore the live network">
          <div className="identity-inspector-tabs">
            {signalNodes.map((node, index) => <button type="button" key={node.title} aria-label={`Inspect ${node.title.toLowerCase()}`} aria-pressed={selected === index} onFocus={() => setSelected(index)} onClick={() => setSelected(index)}>{String(index + 1).padStart(2, '0')}</button>)}
          </div>
          <p aria-live="polite"><span>{signalNodes[selected].title}</span> / {signalNodes[selected].role}</p>
        </div>}
        <div className="identity-actions">
          <a href="#signal-architecture" className="identity-button">Explore the system <ArrowDown size={17} aria-hidden="true" /></a>
          <a href={profile.resume} download className="identity-secondary">Résumé <ArrowDownToLine size={15} aria-hidden="true" /></a>
          <a href={`mailto:${profile.email}`} className="identity-secondary identity-email">Contact <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
        <div className="identity-foot">
          <div className="identity-index" aria-hidden="true">{sequence.map((part, index) => <span key={part.counter} className={`identity-index-${index}`}><b>{part.counter}</b> {part.title}</span>)}</div>
          <button type="button" className="identity-motion" aria-pressed={paused} onClick={() => setPaused((current) => !current)}>{paused ? 'Enable intro motion' : 'Pause intro motion'}</button>
          <span className="identity-render-caption">Local depth portrait</span>
        </div>
      </div>
    </section>
  );
}
