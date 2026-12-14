'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectImage, Stage } from '@/content/projects';
import { skills } from '@/content/profile';

const RetrievalRig = dynamic(() => import('./retrieval-rig').then(module => module.RetrievalRig), { ssr: false });
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const range = (progress: number, start: number, end: number) => clamp((progress - start) / (end - start));
const pace = gsap.parseEase('power2.inOut');

export function CutDirector({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(min-width: 850px) and (prefers-reduced-motion: no-preference) and (min-height: 650px)', () => {
      element.dataset.directed = '';
      const cleanup = [...element.querySelectorAll<HTMLElement>('[data-cut]')].map((chapter) => {
        const reel = chapter.querySelector<HTMLElement>('.cut-reel-track');
        const reelWindow = reel?.parentElement;
        const leaves = Array.from(chapter.querySelectorAll<HTMLElement>('[data-reel-item]'));
        const path = chapter.querySelector<SVGPathElement>('[data-drawn-path]');
        const rider = chapter.querySelector<SVGCircleElement>('[data-path-rider]');
        const pathLength = path?.getTotalLength() ?? 0;
        let distance = 0;
        let centers: number[] = [];
        let viewWidth = 0;
        const update = ({ progress }: { progress: number }) => {
          const enter = range(progress,0,.22);
          const exit = range(progress,.78,1);
          chapter.style.setProperty('--p',String(progress));
          chapter.style.setProperty('--enter',String(enter));
          chapter.style.setProperty('--leave',String(exit));
          // The subject and annotation can hold steady while the rail keeps moving.
          chapter.style.setProperty('--beat',String(pace(range(progress,.1,.9))));
          if (path && rider) {
            const point = path.getPointAtLength(pathLength * enterPath(progress));
            rider.setAttribute('cx',String(point.x));
            rider.setAttribute('cy',String(point.y));
          }
          if (reel) {
            const travel = distance * range(progress,.035,.94);
            reel.style.setProperty('--travel',`${-travel}px`);
            leaves.forEach((leaf,index) => {
              const offset = (centers[index] - travel - viewWidth * .49) / viewWidth;
              leaf.style.setProperty('--offset',String(Math.max(-1,Math.min(1,offset))));
            });
          }
          chapter.dispatchEvent(new CustomEvent('cut:render',{ detail: progress }));
        };
        const resize = () => {
          if (!reel || !reelWindow) return;
          viewWidth = reelWindow.clientWidth;
          distance = Math.max(0,reel.scrollWidth - viewWidth);
          centers = leaves.map(leaf => leaf.offsetLeft + leaf.offsetWidth / 2);
        };
        resize();
        const trigger = ScrollTrigger.create({
          trigger:chapter, start:'top top', end:'bottom bottom',
          onRefresh(self) { resize(); update(self); },
          onUpdate:update,
        });
        update(trigger);
        const revealFocused = (event: FocusEvent) => {
          if (!reel || !reelWindow || !(event.target instanceof HTMLElement)) return;
          const leaf = event.target.closest<HTMLElement>('[data-reel-item]');
          if (!leaf) return;
          const box = reelWindow.getBoundingClientRect();
          const focus = event.target.getBoundingClientRect();
          if (focus.left >= box.left && focus.right <= box.right && focus.top >= 0 && focus.bottom <= innerHeight) return;
          const fraction = clamp((leaf.offsetLeft - viewWidth*.15)/Math.max(1,distance));
          scrollTo({ top:trigger.start + (trigger.end-trigger.start) * (.035 + .905*fraction),behavior:'instant' });
          reelWindow.scrollLeft = 0;
        };
        chapter.addEventListener('focusin',revealFocused);
        return () => {
          trigger.kill();
          chapter.removeEventListener('focusin',revealFocused);
          for (const name of ['--p','--enter','--leave','--beat']) chapter.style.removeProperty(name);
          reel?.style.removeProperty('--travel');
          leaves.forEach(leaf => leaf.style.removeProperty('--offset'));
        };
      });
      ScrollTrigger.refresh();
      return () => { cleanup.forEach(dispose => dispose()); delete element.dataset.directed; };
    });
    return () => media.revert();
  }, []);
  return <div className="cut-overhaul" ref={root}>{children}</div>;
}

const enterPath = (progress: number) => range(progress,.08,.84);

export function Evidence({ images, theme }: { images: readonly ProjectImage[]; theme: string }) {
  const [selected,setSelected] = useState(0);
  const image = images[selected];
  return <div className={`cut-evidence cut-evidence-${theme}`}>
    <figure>
      <div className="cut-evidence-image"><Image key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized /></div>
      <figcaption><span aria-live="polite">{image.caption}</span><span>{String(selected+1).padStart(2,'0')} / {String(images.length).padStart(2,'0')}</span></figcaption>
    </figure>
    <div className="cut-evidence-actions" role="group" aria-label="Select an application screenshot">
      <button type="button" aria-label="Previous application screenshot" onClick={() => setSelected((selected + images.length - 1) % images.length)}><ArrowLeft size={18}/></button>
      {images.map((item,index) => {
        const number=String(index+1).padStart(2,'0');
        return <button key={item.src} type="button" aria-pressed={selected===index} aria-label={`${number} ${item.caption}`} onClick={() => setSelected(index)}>{number}</button>;
      })}
      <button type="button" aria-label="Next application screenshot" onClick={() => setSelected((selected+1) % images.length)}><ArrowRight size={18}/></button>
    </div>
  </div>;
}

const pipelinePoints = [{x:84,y:264},{x:345,y:264},{x:598,y:162},{x:869,y:264}];
const pipelinePath = 'M84 264H345L512 162H684L869 264H1112';
const alternate = 'M345 264L512 369H684L869 264';

export function Trace({ stages }: { stages: readonly Stage[] }) {
  const [node,select] = useState(0);
  return <div className="cut-trace">
    <svg className="cut-trace-drawing" viewBox="0 0 1200 460" aria-hidden="true">
      <path className="cut-path-ghost" d={pipelinePath} />
      <path className="cut-path-ghost" d={alternate} />
      <path className="cut-path-live" pathLength="1" data-drawn-path="" d={pipelinePath} />
      <path className="cut-path-live cut-path-other" pathLength="1" d={alternate} />
      <circle data-path-rider="" cx="84" cy="264" r="7" />
      {pipelinePoints.map(({ x,y },index) => <g key={x} className={node===index?'cut-node-active':undefined}><circle cx={x} cy={y} r="24"/><circle cx={x} cy={y} r="5"/><text x={x} y={y-42}>{stages[index].label}</text></g>)}
      <text className="cut-branch-label" x="598" y="414">Defense</text>
    </svg>
    <div className="cut-trace-readout">
      <div role="group" aria-label="Inspect architecture stages">{stages.map((stage,index) => <button key={stage.label} type="button" aria-pressed={node===index} onClick={() => select(index)}>{stage.label}</button>)}</div>
      <p aria-live="polite"><strong>{stages[node].tech}</strong> {stages[node].detail}</p>
    </div>
  </div>;
}

export function Instrument() {
  const holder = useRef<HTMLDivElement>(null);
  const [render,setRender] = useState(false);
  const [live,setLive] = useState(false);
  const [inspect,setInspect] = useState(false);
  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const motion = matchMedia('(min-width:850px) and (min-height:650px) and (prefers-reduced-motion:no-preference)');
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && motion.matches && window.WebGL2RenderingContext && !location.search.includes('still=1')) {
        setRender(true);
        observer.disconnect();
      }
    },{rootMargin:'180px'});
    observer.observe(element);
    const sync = () => { if (!motion.matches) { setLive(false); setRender(false); } else observer.observe(element); };
    motion.addEventListener('change',sync);
    return () => { observer.disconnect(); motion.removeEventListener('change',sync); };
  },[]);
  return <div className="cut-instrument" ref={holder} data-instrument={live?'live':'poster'}>
    <Image src="/media/overhaul/retrieval.webp" width={1260} height={890} alt="An original Blender model of the retrieval instrument with five mounted modules" unoptimized />
    {render && <div className="cut-instrument-live"><RetrievalRig inspect={inspect} holder={holder} onReady={() => setLive(true)} onError={() => {setLive(false);setRender(false);}} /></div>}
    {live && <button type="button" aria-pressed={inspect} onClick={() => setInspect(!inspect)}>{inspect?'Close exploded view':'Explode the modules'}</button>}
  </div>;
}

export function SkillCircuit() {
  const [active,setActive] = useState(0);
  return <div className="cut-circuit">
    <div className="cut-circuit-switches" role="group" aria-label="Select a technical discipline">
      {skills.map((skill,index) => <button key={skill.name} type="button" aria-pressed={active===index} onClick={() => setActive(index)}>{skill.short}</button>)}
    </div>
    <svg className="cut-circuit-art" viewBox="0 0 512 240" aria-hidden="true">
      {skills.map((skill,index) => {
        const left = index<4;
        const y = (index%4)*52+43;
        const path = `M${left?7:505} ${y}H${left?92:420}L${left?167:345} 120H256`;
        return <g key={skill.name} data-current={active===index}>
          <path className="cut-circuit-base" d={path} />
          <path className="cut-circuit-signal" d={path} pathLength="1" />
          <circle cx={left?7:505} cy={y} r="4" />
        </g>;
      })}
      <path className="cut-circuit-core" d="M256 84L291 103V137L256 156L221 137V103Z" />
      <circle className="cut-circuit-terminal" cx="256" cy="120" r="6" />
    </svg>
    <div className="cut-circuit-detail" aria-live="polite"><h3>{skills[active].name}</h3><p>{skills[active].items.join(' · ')}</p></div>
    <details><summary>Read the complete toolkit</summary>
      <dl>{skills.map(skill => <div key={skill.name}><dt>{skill.name}</dt><dd>{skill.items.join(', ')}</dd></div>)}</dl>
    </details>
  </div>;
}
