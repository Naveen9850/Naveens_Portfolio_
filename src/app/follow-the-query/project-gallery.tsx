'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, X } from 'lucide-react';
import { cropLabels, eventlyMetrics, type Project } from '@/content/projects';
import { PortChips } from './port-frame';

export const openProjectEvent = 'query:open-project';
export const focusProjectEvent = 'query:focus-project';

export function ProjectGallery({ projects }: { projects: readonly Project[] }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(0);
  const project = projects[opened];

  const openCase = useCallback((index: number) => {
    if (!projects[index] || !panel.current || panel.current.open) return;
    setOpened(index);
    panel.current.showModal();
  }, [projects]);

  useEffect(() => {
    const show = (event: Event) => openCase((event as CustomEvent<number>).detail);
    window.addEventListener(openProjectEvent, show);
    return () => window.removeEventListener(openProjectEvent, show);
  }, [openCase]);

  const cards = [...projects].sort((a, b) => Number(b.slug === 'nemo-ai') - Number(a.slug === 'nemo-ai'));
  const featured = cards.find(item => item.slug === 'legal-rag')!;
  const entries = [featured, ...cards.filter(item => item !== featured)];
  return <>
    <div className="port-grid port-project-grid" aria-label="Selected projects">
      {entries.map(item => {
        const index = projects.indexOf(item);
        const shot = item.images[0];
        const isFeatured = item === featured;
        return <article className={`port-glass port-project-card ${isFeatured ? 'port-featured' : ''}`}
          data-port-reveal data-port-tilt key={item.slug} id={`gallery-${item.slug}`}
          onPointerEnter={() => { if (index < 3) window.dispatchEvent(new CustomEvent(focusProjectEvent, { detail: index })); }}>
          <div className="port-project-copy">
            <div className="port-project-top">
              <span className={`port-badge ${isFeatured ? 'port-bright' : ''}`}>{isFeatured ? 'Featured' : item.category}</span>
              {(item.demo || item.repo) && <a className="port-project-arrow" href={item.demo ?? item.repo} aria-label={`Open ${item.short} ${item.demo ? 'demo' : 'repository'}`}>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>}
            </div>
            <h3><a href={`/work/${item.slug}`} className="port-project-case" aria-haspopup="dialog"
              onFocus={() => { if (index < 3) window.dispatchEvent(new CustomEvent(focusProjectEvent, { detail: index })); }}
              onClick={event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !panel.current) return;
                event.preventDefault();
                openCase(index);
              }}>{item.short}</a></h3>
            <p>{item.summary}</p>
            <PortChips items={item.stack.slice(0, 5)} />
          </div>
          {shot && (!item.concept || isFeatured) && <div className={`port-project-media ${shot.height > shot.width ? 'port-project-mobile-shot' : ''}`}>
            <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height}
              sizes={isFeatured ? '(max-width: 900px) 92vw, 580px' : '(max-width: 600px) 92vw, 390px'} />
            {item.slug === 'nemo-ai' && <small>Synthetic walkthrough</small>}
          </div>}
        </article>;
      })}
    </div>
    <dialog className="query-dialog port-case-dialog" ref={panel} aria-labelledby="query-case-title">
      <div className="query-dialog-inner">
        <form method="dialog"><button className="query-dialog-close" aria-label="Close case study"><X size={20} aria-hidden="true" /></button></form>
        <h3 id="query-case-title">{project.title}</h3>
        <p>{project.summary}</p>
        <h4>Problem</h4><p>{project.problem}</p>
        <h4>My role</h4><p>{project.contribution}</p>
        <h4>Stack</h4><PortChips items={project.stack} />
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
