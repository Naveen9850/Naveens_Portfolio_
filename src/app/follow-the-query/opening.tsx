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
  if (!opening || location.hash || scrollY > 16 || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  opening.dataset.entrance = 'pending';
  setTimeout(() => {
    if (opening.dataset.entrance === 'pending') opening.dataset.entrance = 'complete';
  }, 2300);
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
  const frame = useRef<OpeningFrame>({ progress: 0, journey: -1, pointerX: 0, pointerY: 0 });
  const [mode, setMode] = useState<'still' | 'loading' | 'live'>('still');

  useLayoutEffect(() => {
    const range = track.current;
    const viewport = stage.current;
    if (!range || !viewport) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.matchMedia();

    context.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 641px)' }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
      const allowWorld = conditions.wide && !device.connection?.saveData
        && !(device.deviceMemory && device.deviceMemory <= 2)
        && new URLSearchParams(location.search).get('view') !== 'still';
      if (allowWorld) range.dataset.camera = 'enabled';
      const resetMode = !allowWorld ? requestAnimationFrame(() => setMode('still')) : 0;
      const name = range.querySelectorAll('.query-name b');
      const portrait = range.querySelector('.query-portrait img');
      const actions = range.querySelector('.query-actions');
      const stops = stationOrder.map(name => range.querySelector<HTMLElement>(`[data-query-stop="${name}"]`));
      let offsets: number[] = [];
      const motion = frame.current;
      let intro = false;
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
        if (event.pointerType === 'touch' || intro || motion.progress > .12) return;
        resetPointer?.kill();
        motion.pointerX = (event.clientX / viewport.clientWidth - .5) * 2;
        motion.pointerY = (event.clientY / viewport.clientHeight - .5) * 2;
        publish();
      };
      const reset = () => {
        resetPointer?.kill();
        resetPointer = gsap.to(motion, { pointerX: 0, pointerY: 0, duration: .55, ease: 'power3.out', onUpdate: publish });
      };

      const entrance = gsap.timeline({
        paused: true,
        defaults: { ease: 'power4.out', clearProps: 'transform,opacity' },
        onComplete: () => { intro = false; range.dataset.entrance = 'complete'; },
      });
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
          const amount = (distance - offsets[index]) / (offsets[index + 1] - offsets[index]);
          motion.journey = index + gsap.utils.clamp(0, 1, (amount - .46) / .54);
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
            if (intro) entrance.progress(1);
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

      if (!window.location.hash && scroll.progress < .012
        && range.dataset.entrance === 'pending') {
        intro = true;
        gsap.set(name[0], { xPercent: -110 });
        gsap.set(name[1], { xPercent: 110 });
        gsap.set(portrait, { yPercent: 113 });
        gsap.set(actions, { opacity: 0, y: 12 });
        entrance.to(name[0], { xPercent: 0, duration: .82 }, 0)
          .to(name[1], { xPercent: 0, duration: .82 }, 0)
          .to(portrait, { yPercent: 0, duration: 1.03 }, .90)
          .to(actions, { opacity: 1, y: 0, duration: .54 }, 1.75);
        range.dataset.entrance = 'playing';
        entrance.play();
      } else {
        range.dataset.entrance = 'complete';
      }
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
        entrance.revert();
        scroll.kill();
        gsap.set([name[0], name[1], portrait, actions], { clearProps: 'transform,opacity' });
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
