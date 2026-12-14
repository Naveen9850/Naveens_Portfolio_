import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Architecture } from '@/components/technical';
import { Gallery } from '@/components/gallery';
import { cropLabels, eventlyMetrics, projects } from '@/content/projects';
import { siteUrl } from '@/content/site';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return projects.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return { title: project.title, description: project.summary, alternates: { canonical: `/work/${slug}` }, openGraph: { title: project.title, description: project.summary, images: [{ url: project.images[0].src, alt: project.images[0].alt }] } };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const record = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.title, description: project.summary, url: `${siteUrl}/work/${slug}`, creator: { '@type': 'Person', name: 'Naveen Mustipalli' }, image: new URL(project.images[0].src, siteUrl).href };
  return (
    <article className="case-study" style={{ '--project-accent': project.accent } as React.CSSProperties}>
      <div className="wrap">
        <header className="case-header">
          <Link className="case-back" href="/#work"><ArrowLeft size={16} aria-hidden="true" /> Selected work</Link>
          <p className="section-label"><span className="signal-dot" /> {project.status ?? project.category}</p>
          <h1>{project.title}</h1>
          <p className="case-deck">{project.summary}</p>
          <div className="case-links">{project.repo && <a className="button button-light" href={project.repo}><Github size={17} aria-hidden="true" /> Source repository</a>}{project.demo && <a className="button button-link" href={project.demo}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a>}</div>
        </header>
        {project.concept ? <figure className="case-concept"><Image src={project.images[0].src} alt={project.images[0].alt} width={1500} height={900} unoptimized /><figcaption>{project.images[0].caption}</figcaption></figure> : <Gallery images={project.images} theme={slug === 'evently' ? 'event' : slug === 'plantx' ? 'plant' : 'law'} />}
        <section className="case-content" aria-labelledby="overview-title">
          <div className="case-sidebar"><div><h2 id="overview-title">Overview</h2><p>{project.category}</p></div><div><h3>Technology</h3><ul className="stack-list">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
          <div className="case-narrative"><div><h3>Problem</h3><p>{project.problem}</p></div><div><h3>Solution</h3><p>{project.solution}</p></div><div><h3>My contribution</h3><p>{project.contribution}</p></div></div>
        </section>
        <section className="case-section" aria-labelledby="architecture-title"><h2 id="architecture-title">System architecture</h2><Architecture stages={project.stages} label={`${project.short} architecture`} /></section>
        <section className="case-section" aria-labelledby="decisions-title"><h2 id="decisions-title">Engineering decisions</h2><div className="decision-grid">{project.decisions.map((decision) => <div key={decision.title}><h3>{decision.title}</h3><p>{decision.description}</p></div>)}</div></section>
        <section className="case-section" aria-labelledby="results-title">
          <h2 id="results-title">{project.status ? 'Project status' : 'Results'}</h2>
          {slug === 'evently' && <dl className="case-metrics">{eventlyMetrics.map((metric) => <div key={metric.value}><dt>{metric.label}</dt><dd>{metric.value}</dd><dd className="metric-note">{metric.note}</dd></div>)}</dl>}
          {slug === 'plantx' && <ul className="case-tag-list">{cropLabels.map((item) => <li key={item}>{item}</li>)}</ul>}
          <ul className="case-results">{project.results.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <Link href={`/work/${next.slug}`} className="case-next"><span><small>Next case study</small>{next.title}</span><ArrowRight size={29} aria-hidden="true" /></Link>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(record).replaceAll('<', '\\u003c') }} />
    </article>
  );
}
