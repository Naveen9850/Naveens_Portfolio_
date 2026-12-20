'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { cropLabels, eventlyMetrics, type Project } from '@/content/projects';

export const openProjectEvent = 'query:open-project';
export const focusProjectEvent = 'query:focus-project';

export function ProjectGallery({ projects }: { projects: readonly Project[] }) {
  const gallery = useRef<HTMLOListElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [opened, setOpened] = useState(0);
  const project = projects[opened];

  const openCase = useCallback((index: number) => {
    if (!projects[index] || !panel.current || panel.current.open) return;
    setOpened(index);
    if (gallery.current && gallery.current.scrollWidth <= gallery.current.clientWidth) setSelected(index);
    panel.current.showModal();
  }, [projects]);

  useEffect(() => {
    const show = (event: Event) => openCase((event as CustomEvent<number>).detail);
    window.addEventListener(openProjectEvent, show);
    return () => window.removeEventListener(openProjectEvent, show);
  }, [openCase]);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(focusProjectEvent, { detail: selected }));
  }, [selected]);

  function move(index: number) {
    const next = Math.min(projects.length - 1, Math.max(0, index));
    const strip = gallery.current;
    const card = strip?.children[next];
    if (!strip || !card) return;
    if (strip.scrollWidth <= strip.clientWidth) {
      setSelected(next);
      return;
    }
    const left = strip.scrollLeft + card.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  function syncSelection() {
    const strip = gallery.current;
    if (!strip) return;
    const start = strip.getBoundingClientRect().left;
    const next = Array.from(strip.children).reduce((closest, card, index, cards) =>
      Math.abs(card.getBoundingClientRect().left - start) < Math.abs(cards[closest].getBoundingClientRect().left - start)
        ? index : closest, 0);
    setSelected(next);
  }

  return <>
    <div className="query-gallery-navigation" aria-label="Project gallery controls">
      <span aria-live="polite">{selected + 1} / {projects.length}</span>
      <button type="button" aria-label="Previous project" disabled={selected === 0} onClick={() => move(selected - 1)}><ArrowLeft aria-hidden="true" size={18} /></button>
      <button type="button" aria-label="Next project" disabled={selected === projects.length - 1} onClick={() => move(selected + 1)}><ArrowRight aria-hidden="true" size={18} /></button>
    </div>
    <ol className="query-gallery" aria-label="Project monitors" ref={gallery} onScroll={syncSelection}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const next = Math.min(projects.length - 1, Math.max(0, selected + (event.key === 'ArrowRight' ? 1 : -1)));
        gallery.current?.children[next]?.querySelector('a')?.focus({ preventScroll: true });
        move(next);
      }}>
      {projects.map((item, index) => {
        const shot = item.images.find(image => image.src.includes('confirmation')) ?? item.images[0];
        return <li key={item.slug} id={`gallery-${item.slug}`} data-selected={selected === index ? 'true' : undefined}>
          <div className="query-monitor">
            <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height}
              sizes="(max-width: 640px) 80vw, (max-width: 1000px) 64vw, 600px" />
          </div>
          <a href={`/work/${item.slug}`} className="query-gallery-title"
            aria-describedby={`query-gallery-summary-${item.slug}`} aria-haspopup="dialog"
            onClick={event => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !panel.current) return;
              event.preventDefault();
              openCase(index);
            }}>
            {item.short}<ArrowUpRight size={19} aria-hidden="true" />
          </a>
          <p className="query-gallery-summary" id={`query-gallery-summary-${item.slug}`}>{item.summary}</p>
        </li>;
      })}
    </ol>
    <dialog className="query-dialog" ref={panel} aria-labelledby="query-case-title">
      <div className="query-dialog-inner">
        <form method="dialog"><button className="query-dialog-close" aria-label="Close case study"><X size={20} aria-hidden="true" /></button></form>
        <h3 id="query-case-title">{project.title}</h3>
        <p>{project.summary}</p>
        <h4>Problem</h4><p>{project.problem}</p>
        <h4>My role</h4><p>{project.contribution}</p>
        <h4>Stack</h4><ul className="query-chips">{project.stack.map(item => <li key={item}>{item}</li>)}</ul>
        <h4>Outcomes</h4>
        {project.slug === 'evently' ? <ul>{eventlyMetrics.map(item =>
          <li key={item.label}><strong>{item.value}</strong> {item.label.toLowerCase()}. {item.note}.</li>)}
        </ul> : <ul>{project.results.map(result => <li key={result}>{result}</li>)}</ul>}
        {project.slug === 'plantx' && <details><summary>Seven model labels</summary><ul>{cropLabels.map(label => <li key={label}>{label}</li>)}</ul></details>}
        <div className="query-panel-links">
          {project.demo && <a href={project.demo}>Live project <ArrowUpRight size={15} aria-hidden="true" /></a>}
          {project.repo && <a href={project.repo}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>}
          <a href={`/work/${project.slug}`}>Full case study <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </dialog>
  </>;
}
