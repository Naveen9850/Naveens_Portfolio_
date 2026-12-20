'use client';

import { Component, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const World = dynamic(() => import('./world'), { ssr: false });
export const queryFrameEvent = 'query:frame';
const prepareEntrance = `(() => {
  const opening = document.currentScript?.parentElement;
  if (!opening || (location.hash && location.hash !== '#query-top') || scrollY > 16
    || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  opening.dataset.entrance = 'pending';
  setTimeout(() => {
    if (opening.dataset.entrance === 'pending') delete opening.dataset.entrance;
  }, 8000);
})();`;

export type OpeningFrame = { progress: number; journey: number; pointerX: number; pointerY: number };
const stationOrder = ['about', 'study', 'skills', 'projects', 'experience', 'certificates', 'contact'];

class WorldBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Opening({ children, chapters }: { children: ReactNode; chapters: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const entranceFinished = useRef(false);
  const frame = useRef<OpeningFrame>({ progress: 0, journey: -1, pointerX: 0, pointerY: 0 });
  const [mode, setMode] = useState<'still' | 'loading' | 'live'>('still');

  useLayoutEffect(() => {
    const range = track.current;
    const viewport = stage.current;
    const page = range?.closest('.query-page');
    if (!range || !viewport || !page) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.matchMedia();
    let finishEntrance: (() => void) | undefined;

    const markEntranceComplete = () => {
      entranceFinished.current = true;
      range.dataset.entrance = 'complete';
      finishEntrance = undefined;
    };

    context.add('(prefers-reduced-motion: no-preference)', () => {
      if (entranceFinished.current || scrollY > 16 || (location.hash && location.hash !== '#query-top')) {
        markEntranceComplete();
        return;
      }

      const firstName = viewport.querySelector('.query-name-given b');
      const lastName = viewport.querySelector('.query-name-family b');
      const portrait = viewport.querySelector('.query-portrait img');
      const copy = viewport.querySelectorAll('.query-role, .query-actions');
      const chrome = [page.querySelector('.query-nav'), viewport.querySelector('.query-travel')];

      const entrance = gsap.timeline({
        paused: true,
        defaults: { ease: 'power4.out' },
        onComplete: markEntranceComplete,
      });
      entrance.fromTo(firstName, { x: -innerWidth }, { x: 0, duration: .82, clearProps: 'transform' }, 0)
        .fromTo(lastName, { x: innerWidth }, { x: 0, duration: .82, clearProps: 'transform' }, .18)
        .fromTo(portrait, { y: window.innerHeight }, { y: 0, duration: 1.03, clearProps: 'transform' }, 1.04)
        .fromTo(copy, { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: .48, clearProps: 'opacity,transform' }, 2.07)
        .fromTo(chrome, { opacity: 0 }, { opacity: 1, duration: .48, clearProps: 'opacity' }, 2.07);

      finishEntrance = () => { entrance.progress(1); };
      const revealOnFocus = () => finishEntrance?.();
      page.addEventListener('focusin', revealOnFocus);
      entrance.play();
      range.dataset.entrance = 'playing';

      return () => {
        page.removeEventListener('focusin', revealOnFocus);
        finishEntrance = undefined;
        // A Strict Mode cleanup can run before the first animation frame.
        if (!entranceFinished.current) delete range.dataset.entrance;
      };
    });

    context.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 641px)' }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
      const allowWorld = conditions.wide && !device.connection?.saveData
        && !(device.deviceMemory && device.deviceMemory <= 2)
        && new URLSearchParams(location.search).get('view') !== 'still';
      if (allowWorld) range.dataset.camera = 'enabled';
      const resetMode = !allowWorld ? requestAnimationFrame(() => setMode('still')) : 0;
      const stops = stationOrder.map(name => range.querySelector<HTMLElement>(`[data-query-stop="${name}"]`));
      let offsets: number[] = [];
      const motion = frame.current;
      let paintRequest = 0;
      let loadRequest = 0;
      let idleRequest = 0;
      let worldRequested = false;
      let resetPointer: gsap.core.Tween | undefined;

      const publish = () => {
        if (paintRequest) return;
        paintRequest = window.requestAnimationFrame(() => {
          paintRequest = 0;
          const { progress, journey, pointerX, pointerY } = motion;
          viewport.style.setProperty('--query-progress', progress.toFixed(5));
          viewport.style.setProperty('--query-x', pointerX.toFixed(4));
          viewport.style.setProperty('--query-y', pointerY.toFixed(4));
          viewport.style.setProperty('--query-journey-progress', String(journey < 0 ? progress * .15 : .15 + journey * .85 / 6));
          viewport.dataset.progress = progress.toFixed(3);
          viewport.dataset.journey = journey.toFixed(2);
          viewport.dataset.travelling = String(progress >= .12);
          window.dispatchEvent(new Event(queryFrameEvent));
        });
      };
      const showWorld = () => {
        window.clearTimeout(loadRequest);
        window.cancelIdleCallback?.(idleRequest);
        if (worldRequested || !allowWorld) return;
        worldRequested = true;
        setMode('loading');
      };
      const pointer = (event: PointerEvent) => {
        if (event.pointerType === 'touch' || finishEntrance || motion.progress > .12) return;
        resetPointer?.kill();
        motion.pointerX = (event.clientX / viewport.clientWidth - .5) * 2;
        motion.pointerY = (event.clientY / viewport.clientHeight - .5) * 2;
        publish();
      };
      const reset = () => {
        resetPointer?.kill();
        resetPointer = gsap.to(motion, { pointerX: 0, pointerY: 0, duration: .55, ease: 'power3.out', onUpdate: publish });
      };

      const move = (distance: number) => {
        if (!allowWorld || offsets.length < 2) return;
        const about = offsets[0];
        motion.progress = distance < about
          ? gsap.utils.clamp(0, 1, distance / Math.max(1, about))
          : 1;
        let index = offsets.findIndex((offset, i) => i > 0 && offset > distance) - 1;
        if (distance >= offsets[offsets.length - 1]) index = offsets.length - 1;
        if (distance < about) index = -1;
        if (index < 0) motion.journey = -1;
        else if (index === offsets.length - 1) motion.journey = index;
        else {
          const next = offsets[index + 1];
          const exit = parseFloat(stops[index]?.style.getPropertyValue('--port-exit-distance') ?? '');
          const runway = exit > 0 ? exit : (next - offsets[index]) * .54;
          motion.journey = index + gsap.utils.clamp(0, 1, (distance - (next - runway)) / runway);
        }
        viewport.dataset.heroControls = distance < about * .85 ? 'visible' : 'hidden';
        publish();
      };
      const scroll = ScrollTrigger.create({
        trigger: range,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate(self) {
          if (self.progress > .015) {
            finishEntrance?.();
            showWorld();
          }
          move(self.scroll() - self.start);
        },
        onRefresh(self) {
          const start = range.getBoundingClientRect().top;
          offsets = stops.map((stop, index) => {
            if (!stop) return 0;
            const headerOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            const top = Math.floor(stop.getBoundingClientRect().top - start - headerOffset);
            return index === stops.length - 1 ? Math.min(top, self.end - self.start) : top;
          });
          move(self.scroll() - self.start);
        },
      });

      loadRequest = window.setTimeout(() => {
        if (window.requestIdleCallback) idleRequest = window.requestIdleCallback(showWorld, { timeout: 800 });
        else showWorld();
      }, 900);
      viewport.addEventListener('pointermove', pointer);
      viewport.addEventListener('pointerleave', reset);
      const layout = new ResizeObserver(() => scroll.refresh());
      layout.observe(range);

      return () => {
        layout.disconnect();
        cancelAnimationFrame(resetMode);
        window.clearTimeout(loadRequest);
        window.cancelAnimationFrame(paintRequest);
        window.cancelIdleCallback?.(idleRequest);
        viewport.removeEventListener('pointermove', pointer);
        viewport.removeEventListener('pointerleave', reset);
        resetPointer?.kill();
        scroll.kill();
        Object.assign(motion, { progress: 0, journey: -1, pointerX: 0, pointerY: 0 });
        for (const property of ['--query-progress', '--query-x', '--query-y', '--query-journey-progress']) viewport.style.removeProperty(property);
        delete viewport.dataset.progress;
        delete viewport.dataset.journey;
        delete viewport.dataset.heroControls;
        delete viewport.dataset.travelling;
        delete range.dataset.camera;
      };
    });
    context.add('(prefers-reduced-motion: reduce)', () => {
      markEntranceComplete();
      const reset = window.requestAnimationFrame(() => setMode('still'));
      return () => window.cancelAnimationFrame(reset);
    });
    return () => context.revert();
  }, []);

  const onReady = useCallback(() => setMode('live'), []);
  const onFailure = useCallback(() => setMode('still'), []);

  return (
    <div className="query-opening" ref={track} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: prepareEntrance }} />
      <div className="query-stage" ref={stage} data-world={mode}>
        <div className="query-plates" aria-hidden="true">
          <picture className="query-room">
            <source media="(max-width: 640px)" srcSet="/media/follow-the-query/opening-mobile.webp" />
            <img src="/media/follow-the-query/opening.webp" alt="" fetchPriority="high" />
          </picture>
          <picture className="query-threshold">
            <source media="(max-width: 640px)" srcSet="/media/follow-the-query/threshold-mobile.webp" />
            <img src="/media/follow-the-query/threshold.webp" alt="" loading="lazy" />
          </picture>
        </div>
        {mode !== 'still' && (
          <div className="query-world" aria-hidden="true">
            <WorldBoundary onFailure={onFailure}>
              <World frame={frame} onReady={onReady} onFailure={onFailure} />
            </WorldBoundary>
          </div>
        )}
        <div className="query-portrait" aria-hidden="true">
          <Image src="/media/studio/hero.webp" alt="" width={1000} height={1094} preload unoptimized />
        </div>
        {children}
        {mode === 'loading' && <span className="query-loading" role="status">Loading the 3D scene</span>}
        <div className="query-travel" aria-hidden="true"><i /></div>
      </div>
      {chapters}
    </div>
  );
}
