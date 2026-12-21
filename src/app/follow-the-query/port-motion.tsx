'use client';

import { useLayoutEffect, useRef } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function ease(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function PortMotion() {
  const glow = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const glowNode = glow.current;
    const chapters = glowNode?.closest<HTMLElement>('.query-chapters');
    if (!chapters || !glowNode) return;
    const light = glowNode;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const ticker = chapters.querySelector<HTMLElement>('.port-tickers');
    const scenes = Array.from(chapters.querySelectorAll<HTMLElement>('.port-station')).map(section => ({
      section,
      pin: section.querySelector<HTMLElement>('.port-pin')!,
      window: section.querySelector<HTMLElement>('.port-scene-window')!,
      content: section.querySelector<HTMLElement>('.port-scene-content')!,
      start: 0, entry: 0, read: 0, hold: 0, exit: 0,
    }));
    let frame = 0;
    let pointerFrame = 0;
    let onHash = 0;
    let contactLandingTimer = 0;
    let tilted: HTMLElement | null = null;
    let layoutDirty = true;
    const landingHash = location.hash;
    let contactLanding = landingHash === '#query-contact';
    const landingScene = contactLanding ? scenes.find(({ section }) => section.id === 'query-contact') : undefined;

    function measure() {
      for (const scene of scenes) {
        const height = scene.pin.clientHeight;
        scene.entry = Math.round(Math.min(275, Math.max(185, height * .30)));
        scene.hold = Math.round(Math.min(255, height * .30));
        scene.exit = Math.round(Math.min(390, Math.max(245, height * .43)));
        scene.read = Math.max(0, scene.content.offsetHeight - scene.window.clientHeight);
        scene.section.style.setProperty('--port-entry-distance', `${scene.entry}px`);
        scene.section.style.setProperty('--port-exit-distance', `${scene.exit}px`);
        scene.section.style.setProperty('--port-travel', `${scene.entry + scene.hold + scene.read + scene.exit}px`);
      }
      const y = scrollY;
      for (const scene of scenes) {
        const pinTop = parseFloat(getComputedStyle(scene.pin).top) || 0;
        scene.start = scene.section.getBoundingClientRect().top + y - pinTop;
      }
      layoutDirty = false;
    }

    function paint() {
      frame = 0;
      if (!motion.matches) return;
      if (layoutDirty) measure();
      if (contactLanding && location.hash === landingHash && landingScene && scrollY < landingScene.start + landingScene.entry) {
        scrollTo({ top: landingScene.start + landingScene.entry + 2, behavior: 'instant' });
      }
      const y = scrollY;
      for (const scene of scenes) {
        const { section, entry, exit, hold, read } = scene;
        const travel = y - scene.start;
        const exitStart = entry + hold + read;
        const phase = travel < 0 ? 'before' : travel < entry ? 'enter'
          : travel < exitStart ? 'read' : travel < exitStart + exit ? 'exit' : 'after';
        if (section.dataset.portPhase !== phase) section.dataset.portPhase = phase;
        if (phase === 'before' || phase === 'after') continue;

        const arrival = clamp(travel / entry);
        const departure = clamp((travel - exitStart) / exit);
        const titleIn = ease(arrival / .62);
        const panelIn = ease((arrival - .28) / .72);
        const titleOut = ease(departure / .60);
        const panelOut = ease((departure - .23) / .62);
        section.style.setProperty('--port-title-alpha', (titleIn * (1 - titleOut)).toFixed(3));
        section.style.setProperty('--port-panel-alpha', (panelIn * (1 - panelOut)).toFixed(3));
        section.style.setProperty('--port-title-x', `${(-56 * (1 - titleIn) - 125 * titleOut).toFixed(1)}px`);
        section.style.setProperty('--port-panel-x', `${(38 * (1 - panelIn) + 128 * panelOut).toFixed(1)}px`);
        section.style.setProperty('--port-panel-scale', (1 - .055 * (1 - panelIn) - .13 * panelOut).toFixed(3));
        section.style.setProperty('--port-read-y', `${-Math.max(0, Math.min(read, travel - entry))}px`);
        section.style.setProperty('--port-sweep-x', `${(118 - 136 * departure).toFixed(2)}vw`);
        section.style.setProperty('--port-sweep-alpha', (.76 * Math.sin(Math.PI * departure)).toFixed(3));
      }
    }

    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(paint);
    }

    const refresh = () => {
      layoutDirty = true;
      schedule();
    };

    function revealFocusedControl(event: FocusEvent) {
      const target = event.target;
      if (!motion.matches || !(target instanceof HTMLElement) || !target.matches(':focus-visible')
        || target.closest('dialog[open]')) return;
      const scene = scenes.find(({ content }) => content.contains(target));
      if (!scene) return;
      const viewport = scene.window.getBoundingClientRect();
      const focused = target.getBoundingClientRect();
      if (scene.section.dataset.portPhase === 'read' && focused.top >= viewport.top
        && focused.bottom <= viewport.bottom) return;
      const local = focused.top - scene.content.getBoundingClientRect().top;
      const read = Math.max(0, Math.min(scene.read, local - scene.window.clientHeight * .2));
      scrollTo({ top: scene.start + scene.entry + read + 1, behavior: 'instant' });
    }

    function resetTilt() {
      tilted?.style.removeProperty('--port-rx');
      tilted?.style.removeProperty('--port-ry');
      tilted = null;
    }

    function leave() {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      delete light.dataset.portGlow;
      resetTilt();
    }

    function spotlight(event: PointerEvent) {
      if (!motion.matches || !pointer.matches || event.pointerType === 'touch') return;
      const target = event.target instanceof Element ? event.target : null;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      const { clientX, clientY } = event;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const first = ticker ?? scenes[0]?.section;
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
        card.style.setProperty('--port-rx', `${6 - clamp((clientY - rect.top) / rect.height) * 12}deg`);
        card.style.setProperty('--port-ry', `${clamp((clientX - rect.left) / rect.width) * 12 - 6}deg`);
      });
    }

    const configureMotion = () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(onHash);
      frame = 0;
      if (!motion.matches) {
        delete chapters.dataset.portCinema;
        leave();
        return;
      }
      chapters.dataset.portCinema = '';
      layoutDirty = true;
      paint();
    };

    // Apply the scrollytelling layout before restoring a direct chapter link.
    configureMotion();
    const alignHash = () => {
      if (!motion.matches || location.hash !== landingHash) return;
      const target = scenes.find(({ section }) => `#${section.id}` === landingHash)?.section;
      target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const alignContactAfterLoad = () => {
      if (contactLanding) alignHash();
    };
    const cancelContactLanding = () => { contactLanding = false; };
    if (motion.matches && landingHash) {
      onHash = requestAnimationFrame(alignHash);
      // The browser can restore the native hash before the pinned track sizes settle.
      if (contactLanding) {
        if (document.readyState !== 'complete') window.addEventListener('load', alignContactAfterLoad, { once: true });
        contactLandingTimer = window.setTimeout(cancelContactLanding, 1800);
        window.addEventListener('pointerdown', cancelContactLanding, { once: true, passive: true });
        window.addEventListener('wheel', cancelContactLanding, { once: true, passive: true });
        window.addEventListener('keydown', cancelContactLanding, { once: true });
      }
    }

    const resize = new ResizeObserver(refresh);
    resize.observe(chapters);
    for (const { content, window } of scenes) {
      resize.observe(content);
      resize.observe(window);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      if (ticker) ticker.dataset.portOnstage = String(entry.isIntersecting);
    });
    if (ticker) visibility.observe(ticker);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', refresh);
    window.addEventListener('pointermove', spotlight, { passive: true });
    chapters.addEventListener('focusin', revealFocusedControl);
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    motion.addEventListener('change', configureMotion);
    pointer.addEventListener('change', leave);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(onHash);
      window.clearTimeout(contactLandingTimer);
      leave();
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('pointermove', spotlight);
      chapters.removeEventListener('focusin', revealFocusedControl);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('load', alignContactAfterLoad);
      window.removeEventListener('pointerdown', cancelContactLanding);
      window.removeEventListener('wheel', cancelContactLanding);
      window.removeEventListener('keydown', cancelContactLanding);
      motion.removeEventListener('change', configureMotion);
      pointer.removeEventListener('change', leave);
      delete chapters.dataset.portCinema;
      for (const { section } of scenes) {
        for (const name of ['entry-distance', 'exit-distance', 'travel', 'title-alpha', 'panel-alpha', 'title-x', 'panel-x', 'panel-scale', 'read-y', 'sweep-x', 'sweep-alpha']) {
          section.style.removeProperty(`--port-${name}`);
        }
        delete section.dataset.portPhase;
      }
    };
  }, []);

  return <div className="port-glow" aria-hidden="true" ref={glow} />;
}
