'use client';

import { useEffect } from 'react';

export function ExhibitionMotion() {
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 760px)');
    let cleanup: (() => void) | undefined;
    let disposed = false;

    function activate() {
      cleanup?.();
      if (!query.matches) return;
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, scrollModule]) => {
        if (disposed || !query.matches) return;
        cleanup?.();
        const { gsap } = gsapModule;
        const { ScrollTrigger } = scrollModule;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          const work = document.querySelector('.work');
          if (work) gsap.to(work, {
            '--work-signal': 1,
            ease: 'none',
            scrollTrigger: { trigger: work, start: 'top bottom', end: 'top 12%', scrub: true },
          });
          document.querySelectorAll<HTMLElement>('.kvolt-project, .technical-image').forEach((item) => {
            const image = item.querySelector('img');
            if (!image) return;
            gsap.fromTo(image, { yPercent: -3.5, scale: 1.10 }, {
              yPercent: 3.5, scale: 1.10, ease: 'none',
              scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          });
        });
        cleanup = () => ctx.revert();
      }).catch(() => {});
    }

    function sync() {
      window.removeEventListener('scroll', activate);
      cleanup?.();
      if (!query.matches) return;
      if (window.scrollY > 0) activate();
      else window.addEventListener('scroll', activate, { once: true, passive: true });
    }

    sync();
    query.addEventListener('change', sync);
    return () => { disposed = true; cleanup?.(); window.removeEventListener('scroll', activate); query.removeEventListener('change', sync); };
  }, []);
  return null;
}
