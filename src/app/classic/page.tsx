import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ArrowDownToLine, Github, Leaf } from 'lucide-react';
import { Hero } from '@/components/hero';
import { Gallery } from '@/components/gallery';
import { ExhibitionMotion } from '@/components/exhibition-motion';
import { Architecture, ProcessSteps, SkillsMap } from '@/components/technical';
import { archive, cropLabels, eventlyMetrics, projects } from '@/content/projects';
import { experience, profile } from '@/content/profile';

export const metadata = { robots: { index: false, follow: false } };

const [law, evently, plantx, kvolt, payments, fineTuning] = projects;

function StudyLink({ slug, label = 'Read case study' }: { slug: string; label?: string }) {
  return <Link className="study-link" href={`/work/${slug}`}>{label} <ArrowUpRight size={17} aria-hidden="true" /></Link>;
}

export default function ClassicPortfolio() {
  return (
    <>
      <Hero />
      <ExhibitionMotion />
      <section id="work" className="work section-divider" aria-labelledby="work-title">
        <div className="wrap">
          <div className="section-heading work-heading">
            <div><span className="section-label"><span className="signal-dot" /> Portfolio</span><h2 id="work-title">Selected <em>work.</em></h2></div>
            <p>From legal reasoning to ticket inventory, these projects show how I turn a technical problem into a usable product.</p>
          </div>
          <article className="flagship" aria-labelledby="law-title">
            <div className="flagship-meta project-meta"><span><span className="signal-dot" /> Flagship project</span><span>AI Engineering / Legal Research</span></div>
            <div className="flagship-layout">
              <div className="flagship-copy">
                <h3 id="law-title">Multi-Agent<br />RAG for <em>Indian Law.</em></h3>
                <p>{law.summary}</p>
                <ul className="stack-list" aria-label="Key technologies"><li>LangGraph</li><li>ChromaDB</li><li>FastAPI</li><li>Next.js</li></ul>
                <StudyLink slug={law.slug} />
              </div>
              <Gallery images={law.images} />
            </div>
            <div className="flagship-architecture" id="architecture-home">
              <div><span className="mono">Under the interface</span><h4>Follow the reasoning.</h4><p>Select each stage to trace how a question becomes a cited response.</p></div>
              <Architecture stages={law.stages} label="Legal RAG architecture" />
            </div>
          </article>

          <article className="event-project feature-row" aria-labelledby="evently-title">
            <Gallery images={evently.images} theme="event" />
            <div className="feature-copy">
              <span className="section-label">Full stack / TDD</span>
              <h3 id="evently-title">Evently<span>.</span></h3>
              <p>{evently.summary}</p>
              <dl className="proof-list">{eventlyMetrics.map((stat) => <div key={stat.value}><dt>{stat.label}<small>{stat.note}</small></dt><dd>{stat.value}</dd></div>)}</dl>
              <StudyLink slug={evently.slug} />
            </div>
          </article>

          <article className="plant-project feature-row" aria-labelledby="plantx-title">
            <div className="feature-copy">
              <span className="section-label"><Leaf size={15} aria-hidden="true" /> Applied machine learning</span>
              <h3 id="plantx-title">PlantX<span>.</span></h3>
              <p>{plantx.summary}</p>
              <div className="plant-classes"><h4>Seven model classes</h4><ul>{cropLabels.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <StudyLink slug={plantx.slug} />
            </div>
            <Gallery images={plantx.images} theme="plant" />
          </article>

          <article className="kvolt-project" aria-labelledby="kvolt-title">
            <Image src={kvolt.images[0].src} alt={kvolt.images[0].alt} width={1500} height={900} unoptimized sizes="(max-width: 760px) 92vw, 1240px" />
            <div className="kvolt-content">
              <span className="section-label">{kvolt.status}</span>
              <h3 id="kvolt-title">KVolt.</h3><p>{kvolt.summary}</p><StudyLink slug={kvolt.slug} />
            </div>
            <span className="media-credit">AI-generated concept illustration</span>
          </article>

          <div className="technical-pair" aria-label="More case studies">
            {[payments, fineTuning].map((project) => <article key={project.slug}>
              <div className="technical-image"><Image src={project.images[0].src} alt={project.images[0].alt} width={1500} height={900} unoptimized sizes="(max-width: 760px) 92vw, 570px" /><span className="media-credit">AI-generated concept illustration</span></div>
              <div className="technical-copy"><span className="section-label">{project.category}</span><h3>{project.title}</h3><p>{project.summary}</p><StudyLink slug={project.slug} /></div>
            </article>)}
          </div>

          <div className="archive" aria-labelledby="archive-title">
            <h3 id="archive-title">Project archive</h3>
            <div className="archive-grid">{archive.map((project) => <article key={project.title}>
              <span className="mono">{project.category}</span><h4>{project.title}</h4><p>{project.description}</p>
              {'repo' in project && <div className="archive-links"><a href={project.repo}><Github size={15} aria-hidden="true" /> Source</a><a href={project.demo}>Live demo <ArrowUpRight size={14} aria-hidden="true" /></a></div>}
            </article>)}</div>
          </div>
        </div>
      </section>

      <section id="about" className="about section-divider" aria-labelledby="about-title">
        <div className="wrap about-layout">
          <figure className="portrait"><Image src="/media/naveen.webp" alt="Portrait of Naveen Mustipalli" width={660} height={790} unoptimized /><figcaption>Naveen Mustipalli</figcaption></figure>
          <div className="about-copy"><span className="section-label"><span className="signal-dot" /> About</span><h2 id="about-title">Engineering with <em>intent.</em></h2><p>{profile.summary}</p><p>My B.Tech in Computer Science &amp; Engineering focused on AI and machine learning. I bring that perspective to retrieval, computer vision, API design, and test-driven development.</p><a className="study-link" href={profile.resume} download>Download résumé <ArrowDownToLine size={16} aria-hidden="true" /></a></div>
        </div>
      </section>

      <section className="system-section section-divider" aria-labelledby="skills-title" id="skills">
        <div className="wrap"><div className="section-heading"><div><span className="section-label"><span className="signal-dot" /> Skills</span><h2 id="skills-title">Technical <em>range.</em></h2></div><p>Explore the tools I use across AI, frontend, backend, and software testing.</p></div><SkillsMap /></div>
      </section>

      <section id="experience" className="experience section-divider" aria-labelledby="experience-title">
        <div className="wrap experience-layout">
          <div><span className="section-label"><span className="signal-dot" /> Experience &amp; education</span><h2 id="experience-title">Learning<br />by <em>building.</em></h2></div>
          <ol className="timeline">{experience.map((item) => <li key={item.title}><span className="mono">{item.date}</span><div><h3>{item.title}</h3><span className="timeline-place">{item.place}</span><p>{item.description}</p></div></li>)}</ol>
        </div>
      </section>

      <section className="process-section section-divider" aria-labelledby="process-title">
        <div className="wrap"><div className="section-heading"><div><span className="section-label"><span className="signal-dot" /> Engineering process</span><h2 id="process-title">How I <em>build.</em></h2></div><a className="study-link" href="#contact">Let’s talk <ArrowRight size={16} aria-hidden="true" /></a></div><ProcessSteps /></div>
      </section>
    </>
  );
}
