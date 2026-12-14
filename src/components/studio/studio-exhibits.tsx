import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import { Gallery } from '@/components/gallery';
import { Architecture, ProcessSteps, SkillsMap } from '@/components/technical';
import { archive, cropLabels, eventlyMetrics, projects, type Project } from '@/content/projects';
import { experience, profile } from '@/content/profile';

const [law, evently, plantx, kvolt, payments, fineTuning] = projects;

function CaseLink({ project }: { project: Project }) {
  return <Link className="studio-text-link" href={`/work/${project.slug}`}>Read case study <ArrowUpRight size={16} aria-hidden="true" /></Link>;
}

function ConceptImage({ project }: { project: Project }) {
  const image = project.images[0];
  return <figure className="studio-concept">
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized />
    <figcaption>{image.caption}</figcaption>
  </figure>;
}

export function StudioExhibits() {
  return <>
    <section className="studio-lab studio-panel" aria-labelledby="studio-architecture">
      <div><h2 id="studio-architecture">From question<br />to citation.</h2><p>Trace how the legal RAG system retrieves sources, coordinates the debate, and returns citations.</p></div>
      <Architecture stages={law.stages} label="Legal RAG architecture" />
    </section>

    <section id="studio-evently" className="studio-events studio-panel" aria-labelledby="studio-evently-title">
      <div className="studio-events-head"><div><span className="studio-overline">{evently.category}</span><h2 id="studio-evently-title">Evently</h2></div><div><p>{evently.summary}</p><CaseLink project={evently} /></div></div>
      <div className="studio-event-ticket"><Gallery images={evently.images} theme="event" /><dl className="studio-ticket-results">
        {eventlyMetrics.map(({ value, label, note }) => <div key={label}><dt>{label}</dt><dd><strong>{value}</strong><small>{note}</small></dd></div>)}
      </dl></div>
      <Architecture stages={evently.stages} label="Evently booking lifecycle" />
    </section>

    <section id="studio-plantx" className="studio-field studio-panel" aria-labelledby="studio-plantx-title">
      <div className="studio-field-index">
        <span className="studio-overline">{plantx.category}</span><h2 id="studio-plantx-title">PlantX</h2><p>{plantx.summary}</p>
        <h3>Seven model labels</h3>
        <ol>{cropLabels.map((label) => <li key={label}>{label}</li>)}</ol>
        <CaseLink project={plantx} />
      </div>
      <Gallery images={plantx.images} theme="plant" />
    </section>

    <section id="studio-kvolt" className="studio-drive" aria-labelledby="studio-kvolt-title">
      <ConceptImage project={kvolt} />
      <div><span className="studio-overline">{kvolt.status}</span><h2 id="studio-kvolt-title">KVolt</h2><p>{kvolt.summary}</p><CaseLink project={kvolt} /></div>
    </section>

    <section className="studio-notes studio-panel" aria-labelledby="studio-technical-title">
      <h2 id="studio-technical-title">Technical studies</h2>
      <div>{[payments, fineTuning].map((project) => <article key={project.slug}>
        <ConceptImage project={project} />
        <h3>{project.short}</h3><p>{project.summary}</p>
        <ol aria-label={`${project.short} workflow`}>{project.stages.map((step) => <li key={step.label}>{step.label}</li>)}</ol>
        <CaseLink project={project} />
      </article>)}</div>
    </section>

    <section id="studio-archive" className="studio-records studio-panel" aria-labelledby="studio-archive-title">
      <h2 id="studio-archive-title">Project archive</h2>
      <ul>{archive.map((project) => <li key={project.title}>
        <div><span className="studio-overline">{project.category}</span><h3>{project.title}</h3></div>
        <div><p>{project.description}</p>{'repo' in project && <div className="studio-inline-links"><a href={project.repo}>Source <ArrowUpRight size={15} aria-hidden="true" /></a><a href={project.demo}>Live demo <ArrowUpRight size={15} aria-hidden="true" /></a></div>}</div>
      </li>)}</ul>
    </section>

    <section className="studio-toolkit studio-panel" id="studio-skills" aria-labelledby="studio-toolkit-title">
      <div><h2 id="studio-toolkit-title">Technical range</h2><p>Explore the tools I use across AI systems, frontend, backend, and software testing.</p></div>
      <SkillsMap />
    </section>

    <section className="studio-career studio-panel" id="studio-experience" aria-labelledby="studio-experience-title">
      <div><h2 id="studio-experience-title">Experience<br />and education</h2><a className="studio-text-link" href={profile.resume} download>Download résumé <ArrowDownToLine size={16} aria-hidden="true" /></a></div>
      <ol>{experience.map((item) => <li key={item.title}><span className="studio-overline">{item.date}</span><h3>{item.title}</h3><span>{item.place}</span><p>{item.description}</p></li>)}</ol>
    </section>

    <section className="studio-method studio-panel" aria-labelledby="studio-process-title">
      <h2 id="studio-process-title">Engineering process</h2><ProcessSteps />
    </section>

    <section className="studio-contact studio-panel" id="studio-contact" aria-labelledby="studio-contact-title">
      <h2 id="studio-contact-title">Get in touch</h2>
      <div className="studio-inline-links"><a className="studio-primary" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={16} aria-hidden="true" /></a><a href={profile.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a><a href={profile.linkedin}>LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a></div>
    </section>
  </>;
}
