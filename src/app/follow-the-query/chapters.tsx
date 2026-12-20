import { ArrowUpRight } from 'lucide-react';
import { archive, cropLabels, eventlyMetrics, projects } from '@/content/projects';
import { credentials, earlierEducation, experience, profile } from '@/content/profile';
import { OpenProject, Skills } from './interactions';

export const chapterLinks = [
  ['query-top', 'Hero'], ['query-about', 'Who Am I'], ['query-academic', 'Academic Journey'],
  ['query-skills', 'Technical Skills'], ['query-work', 'Projects'], ['query-experience', 'Experience'],
  ['query-certificates', 'Certificates'], ['query-contact', 'Contact'],
] as const;

const exhibited = projects.filter(project => ['legal-rag', 'evently', 'plantx'].includes(project.slug));
const [puc, ssc] = earlierEducation;
const study = [
  { ...ssc, label: 'SSC' }, { ...puc, label: 'PUC' },
  { title: 'B.Tech in Computer Science & Engineering', label: 'B.Tech', institution: 'KKR & KSR Institute of Technology & Sciences', date: '2022–2026', result: '8.71 CGPA' },
];

export function Chapters() {
  return (
    <div className="query-chapters">
      <div className="query-hero-distance" aria-hidden="true" />
      <section id="query-about" className="query-stop query-about" data-query-stop="about" aria-labelledby="query-about-title">
        <div className="query-caption">
          <h2 id="query-about-title">Who Am I</h2>
          <p>I’m a 2026 computer science graduate building full-stack applications, AI agents and reliable backend services.</p>
        </div>
      </section>
      <section id="query-academic" aria-labelledby="query-academic-title">
        {study.map((item, index) => (
          <article className="query-stop" data-query-stop="study" key={item.label}>
            <div className="query-caption">
              {index === 0 && <h2 id="query-academic-title" className="query-section-name">Academic Journey</h2>}
              <p className="query-datum">{item.date}</p>
              <h3>{item.label} <span>{item.result}</span></h3>
              <p>{item.institution}</p>
              {index === 2 && <p>Computer Science & Engineering, AI & ML</p>}
            </div>
          </article>
        ))}
      </section>
      <section id="query-skills" className="query-stop query-skills" data-query-stop="skills" aria-labelledby="query-skills-title">
        <div className="query-caption">
          <h2 id="query-skills-title">Technical Skills</h2>
          <Skills />
        </div>
      </section>
      <section id="query-work" aria-labelledby="query-work-title">
        {exhibited.map((project, index) => (
          <article className="query-stop query-project" data-query-stop={project.slug} key={project.slug}>
            <div className="query-caption">
              {index === 0 && <h2 id="query-work-title" className="query-section-name">Projects</h2>}
              <h3>{project.short}</h3>
              <p>{project.summary}</p>
              <OpenProject href={(project.demo ?? project.repo)!} name={project.short} />
              <details>
                <summary>Project details</summary>
                <p>{project.contribution}</p>
                {project.slug === 'evently' && <ul>{eventlyMetrics.map(metric => <li key={metric.label}>{metric.value} {metric.label.toLowerCase()} · {metric.note}</li>)}</ul>}
                {project.slug === 'plantx' && <p>{cropLabels.join(' · ')}</p>}
                {project.slug === 'legal-rag' && <p>Legal Q&amp;A returns cited sources. The separate debate workflow runs advocate turns and concludes with judge analysis.</p>}
                <a href={(project.images.find(image => image.src.includes('confirmation')) ?? project.images[0]).src}
                  target="_blank" rel="noopener noreferrer">Open full-size screenshot <ArrowUpRight size={14} aria-hidden="true" /></a>
              </details>
            </div>
          </article>
        ))}
        <div className="query-stop" data-query-stop="archive">
          <div className="query-caption">
            <h3>Other work</h3>
            <p>Fine-tuned an open-source language model with 4-bit QLoRA and exported GGUF for local inference.</p>
            <p>{archive[0].title}</p>
            <OpenProject href={archive[0].demo} name={archive[0].title} />
          </div>
        </div>
      </section>
      <section id="query-experience" aria-labelledby="query-experience-title">
        {experience.slice(0, 2).map((role, index) => (
          <article key={role.title} className="query-stop" data-query-stop="experience">
            <div className="query-caption">
              {index === 0 && <h2 id="query-experience-title" className="query-section-name">Experience</h2>}
              <p className="query-datum">{role.date}</p>
              <h3>{role.title}</h3>
              <p>{role.place}</p><p>{role.description}</p>
            </div>
          </article>
        ))}
      </section>
      <section id="query-certificates" className="query-stop" data-query-stop="certificates" aria-labelledby="query-certificates-title">
        <div className="query-caption">
          <h2 id="query-certificates-title">Certificates</h2>
          <ul className="query-document-list">
            {credentials.map(item => <li key={item.title}>{item.title}{item.issuer && <span>{item.issuer}</span>}</li>)}
          </ul>
        </div>
      </section>
      <section id="query-contact" className="query-stop" data-query-stop="contact" aria-labelledby="query-contact-title">
        <div className="query-caption">
          <h2 id="query-contact-title">Contact</h2>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="query-contact-links">
            <a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={profile.resume} download>Résumé</a>
          </div>
        </div>
      </section>
    </div>
  );
}
