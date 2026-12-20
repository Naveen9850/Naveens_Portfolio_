'use client';

import { useEffect, useRef } from 'react';

export function PortMotion() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = glow.current;
    const chapters = light?.closest<HTMLElement>('.query-chapters');
    if (!chapters || !light) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const sections = Array.from(chapters.querySelectorAll<HTMLElement>('.port-station'));
    const ticker = chapters.querySelector<HTMLElement>('.port-tickers');
    const unrevealed = new Map<HTMLElement, Set<HTMLElement>>();
    let frame = 0;
    let pointerFrame = 0;
    let tilted: HTMLElement | null = null;

    const resetTilt = () => {
      tilted?.style.removeProperty('--port-rx');
      tilted?.style.removeProperty('--port-ry');
      tilted = null;
    };
    const reveal = () => {
      frame = 0;
      for (const [section, cards] of unrevealed) {
        const station = section.getBoundingClientRect();
        if (station.top > innerHeight || station.bottom < 0) continue;
        const progress = innerHeight - station.top;
        for (const card of cards) {
          const bounds = card.getBoundingClientRect();
          const entry = bounds.top - station.top + Math.min(bounds.height * .1, innerHeight * .1);
          if (progress < entry) continue;
          card.dataset.portReveal = 'visible';
          cards.delete(card);
        }
        if (cards.size === 0) unrevealed.delete(section);
      }
    };
    const schedule = () => {
      if (!frame && unrevealed.size) frame = requestAnimationFrame(reveal);
    };
    const spotlight = (event: PointerEvent) => {
      if (!motion.matches || !pointer.matches || event.pointerType === 'touch') return;
      const target = event.target instanceof Element ? event.target : null;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      const { clientX, clientY } = event;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const first = ticker ?? sections[0];
        if (!first || first.getBoundingClientRect().top > clientY) {
          leave();
          return;
        }
        light.style.translate = `${clientX - 150}px ${clientY - 150}px`;
        light.dataset.portGlow = 'visible';
        const card = target?.closest<HTMLElement>('[data-port-tilt]') ?? null;
        if (card !== tilted) resetTilt();
        if (!card) return;
        tilted = card;
        const rect = card.getBoundingClientRect();
        const unit = (value: number) => Math.min(1, Math.max(0, value));
        card.style.setProperty('--port-rx', `${6 - unit((clientY - rect.top) / rect.height) * 12}deg`);
        card.style.setProperty('--port-ry', `${unit((clientX - rect.left) / rect.width) * 12 - 6}deg`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      delete light.dataset.portGlow;
      resetTilt();
    };
    const refreshMotion = () => {
      unrevealed.clear();
      sections.forEach(section => {
        const cards = new Set<HTMLElement>();
        section.querySelectorAll<HTMLElement>('[data-port-reveal]').forEach((node, index) => {
          node.style.setProperty('--port-reveal-delay', ['0s', '.2s', '.3s'][index % 3]);
          if (!motion.matches) delete node.dataset.portReveal;
          else if (node.dataset.portReveal !== 'visible' && node.getBoundingClientRect().top >= innerHeight) {
            node.dataset.portReveal = 'pending';
            cards.add(node);
          }
        });
        if (cards.size) unrevealed.set(section, cards);
      });
      if (!motion.matches) leave();
      schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pointermove', spotlight, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    motion.addEventListener('change', refreshMotion);
    pointer.addEventListener('change', leave);
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(chapters);
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target instanceof HTMLElement) entry.target.dataset.portOnstage = String(entry.isIntersecting);
      }
    });
    if (ticker) visibility.observe(ticker);
    sections.forEach(section => visibility.observe(section));
    refreshMotion();
    return () => {
      cancelAnimationFrame(frame);
      leave();
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', spotlight);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      motion.removeEventListener('change', refreshMotion);
      pointer.removeEventListener('change', leave);
      sections.forEach(section => section.querySelectorAll<HTMLElement>('[data-port-reveal]').forEach(node => {
        delete node.dataset.portReveal;
        node.style.removeProperty('--port-reveal-delay');
      }));
    };
  }, []);

  return <div className="port-glow" aria-hidden="true" ref={glow} />;
}
