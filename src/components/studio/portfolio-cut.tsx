import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { archive, cropLabels, eventlyMetrics, projects, type Project } from '@/content/projects';
import { experience, profile } from '@/content/profile';
import { ProcessSteps } from '@/components/technical';
import { CutDirector, Evidence, Instrument, SkillCircuit, Trace } from './cut-motion';

const [law,evently,plantx,kvolt,payments,fineTuning] = projects;
const chronological = experience.slice(0,3);
const achievements = experience[3];

function Chapter({ id, kind, children }: { id: string; kind: string; children: ReactNode }) {
  return <section id={id} className={`cut cut-${kind}`} data-cut={kind} aria-labelledby={`${id}-title`}>
    <div className="cut-frame">{children}</div>
  </section>;
}

function Case({ project }: { project: Project }) {
  return <Link className="cut-link" href={`/work/${project.slug}`}>Read the case study <ArrowUpRight size={16} aria-hidden="true" /></Link>;
}

function Concept({ project }: { project: Project }) {
  const image=project.images[0];
  return <figure className="cut-concept">
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized />
    <figcaption>{image.caption}</figcaption>
  </figure>;
}

export function PortfolioCut() {
  return <CutDirector>
    <Chapter id="about" kind="intro">
      <div className="cut-intro-bench" aria-hidden="true"><Image src="/media/studio/field-studio.webp" width={1400} height={900} alt="" unoptimized /></div>
      <div className="cut-intro-content">
        <p className="cut-label">About Naveen Mustipalli</p>
        <h2 id="about-title"><span>I build AI</span><span>systems.</span></h2>
        <p>{profile.summary}</p>
        <nav className="cut-jumps" aria-label="Portfolio chapters"><a href="#studio-work">Selected work</a><a href="#skills">Technical skills</a><a href="#experience">Experience</a><a href="#studio-contact">Contact</a></nav>
      </div>
      <span className="cut-intro-line" aria-hidden="true" />
    </Chapter>

    <Chapter id="architecture-home" kind="trace-stage">
      <div className="cut-trace-head">
        <p className="cut-label">Multi-Agent RAG for Indian Law</p>
        <h2 id="architecture-home-title">Follow the<br /><em>evidence.</em></h2>
      </div>
      <Trace stages={law.stages} />
    </Chapter>

    <Chapter id="studio-work" kind="rig">
      <p className="cut-label cut-rig-label">Flagship project</p>
      <h2 id="studio-work-title" className="cut-rig-title"><span>Multi-Agent</span><em>RAG</em></h2>
      <Instrument />
      <div className="cut-rig-overlay"><div className="cut-rig-copy"><p>{law.summary}</p><Case project={law}/></div><Evidence images={law.images} theme="rag" /></div>
    </Chapter>

    <Chapter id="studio-evently" kind="booking">
      <div className="cut-book-type"><p className="cut-label">{evently.category}</p><h2 id="studio-evently-title">Evently</h2><p>{evently.summary}</p><Case project={evently}/></div>
      <div className="cut-book-media">
        <div className="cut-book-behind" aria-hidden="true"><Image src={evently.images[2].src} width={1366} height={900} alt="" unoptimized /></div>
        <Evidence images={[evently.images[1],evently.images[0],evently.images[2],evently.images[3]]} theme="booking" />
      </div>
      <div className="cut-book-footer">
        <ol aria-label="Booking sequence">{evently.stages.map((step) => <li key={step.label}><strong>{step.label}</strong><span>{step.tech}</span></li>)}</ol>
        <dl>{eventlyMetrics.map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd><strong>{metric.value}</strong><small>{metric.note}</small></dd></div>)}</dl>
      </div>
    </Chapter>

    <Chapter id="studio-plantx" kind="plant">
      <div className="cut-plant-typography"><p className="cut-label">{plantx.category}</p><h2 id="studio-plantx-title">PlantX</h2><p>{plantx.summary}</p><Case project={plantx}/></div>
      <div className="cut-plant-screen"><Evidence images={plantx.images} theme="plant"/><div className="cut-scan" aria-hidden="true" /></div>
      <div className="cut-plant-classes"><h3>Seven model labels</h3><ol>{cropLabels.map(label=><li key={label}>{label}</li>)}</ol></div>
    </Chapter>

    <Chapter id="studio-kvolt" kind="charge">
      <Concept project={kvolt} />
      <div className="cut-charge-type"><p className="cut-label">{kvolt.status}</p><h2 id="studio-kvolt-title">KVolt</h2><p>{kvolt.summary}</p><Case project={kvolt}/></div>
    </Chapter>

    <Chapter id="studio-technical" kind="reel">
      <div className="cut-reel-title"><p className="cut-label">System studies</p><h2 id="studio-technical-title">What happens<br />under the hood.</h2></div>
      <div className="cut-reel-window">
        <ol className="cut-reel-track">
          {[payments,fineTuning].map(project=><li key={project.slug} data-reel-item="">
            <Concept project={project}/>
            <div className="cut-reel-copy"><p className="cut-label">{project.category}</p><h3>{project.short}</h3><p>{project.summary}</p><div className="cut-reel-steps" aria-label="Workflow">{project.stages.map(step=><span key={step.label}>{step.label}</span>)}</div><Case project={project}/></div>
          </li>)}
          <li data-reel-item="" className="cut-archive-frame" id="studio-archive">
            <h3>Project archive</h3>
            <ul>{archive.map(project=><li key={project.title}><div><h4>{project.title}</h4><p>{project.description}</p></div>{'repo' in project&&<div className="cut-archive-links"><a href={project.repo}>Source <ArrowUpRight size={14} aria-hidden="true"/></a><a href={project.demo}>Live demo <ArrowUpRight size={14} aria-hidden="true"/></a></div>}</li>)}</ul>
          </li>
        </ol>
      </div>
      <div className="cut-reel-progress" aria-hidden="true"><span/></div>
    </Chapter>

    <Chapter id="skills" kind="skills">
      <div className="cut-skills-title"><p className="cut-label">Technical skills</p><h2 id="skills-title">Tools I use<em>.</em></h2><p>Select a group to trace how the tools fit into my work.</p></div>
      <div className="cut-skill-map"><SkillCircuit /></div>
    </Chapter>

    <Chapter id="experience" kind="record">
      <div className="cut-record-title"><p className="cut-label">Professional background</p><h2 id="experience-title">Experience &amp;<br />education.</h2><a className="cut-link" href={profile.resume} download>Download résumé <ArrowDownToLine size={16} aria-hidden="true" /></a></div>
      <ol className="cut-record-list">{chronological.map(item=><li key={item.title}><span className="cut-label">{item.date}</span><h3>{item.title}</h3><strong>{item.place}</strong><p>{item.description}</p></li>)}
        <li id="achievements"><span className="cut-label">Achievements</span><h3>{achievements.title}</h3><strong>{achievements.place}</strong><p>{achievements.description}</p></li>
      </ol>
    </Chapter>

    <Chapter id="studio-process" kind="process">
      <div><p className="cut-label">Engineering process</p><h2 id="studio-process-title">How I build.</h2></div>
      <ProcessSteps />
    </Chapter>

    <Chapter id="studio-contact" kind="contact">
      <div className="cut-contact-cutout" aria-hidden="true"><Image src="/media/studio/hero.webp" width={1000} height={1095} alt="" unoptimized /></div>
      <div className="cut-contact-content"><h2 id="contact-title"><span>Let’s</span><em>talk.</em></h2><p>For engineering roles and project collaborations.</p><div><a className="cut-link" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={16} aria-hidden="true"/></a><a className="cut-link" href={profile.github}>GitHub <ArrowUpRight size={16} aria-hidden="true"/></a><a className="cut-link" href={profile.linkedin}>LinkedIn <ArrowUpRight size={16} aria-hidden="true"/></a></div></div>
    </Chapter>
  </CutDirector>;
}
