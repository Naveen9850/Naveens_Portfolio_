import Link from 'next/link';
import { archive, earlierPortfolioProjects, projects } from '@/content/projects';
import { earlierEducation, portfolioTimeline, profile } from '@/content/profile';
import { CopyEmail, Skills } from './interactions';
import { ProjectGallery } from './project-gallery';
import { CertificateWall } from './certificate-wall';
import { PortMotion } from './port-motion';
import { PortFooter } from './port-footer';
import { PortChips, PortStation } from './port-frame';

export const chapterLinks = [
  ['query-top', 'Hero'], ['query-about', 'Who Am I'], ['query-academic', 'Academic Journey'],
  ['query-skills', 'Technical Skills'], ['query-work', 'Projects'], ['query-experience', 'Experience'],
  ['query-certificates', 'Certificates'], ['query-contact', 'Contact'],
] as const;

const exhibited = projects.filter(project => ['legal-rag', 'evently', 'plantx'].includes(project.slug));
const queryProjects = [...exhibited, ...projects.filter(project => ['nemo-ai', 'llm-fine-tuning', 'payments'].includes(project.slug))];
const [puc, ssc] = earlierEducation;
const study = [
  { ...ssc, label: 'SSC' }, { ...puc, label: 'PUC' },
  { title: 'B.Tech in Computer Science & Engineering', label: 'B.Tech', institution: 'KKR & KSR Institute of Technology & Sciences', date: '2022–2026', result: '8.71 CGPA' },
];

export function Chapters() {
  return (
    <div className="query-chapters">
      <PortMotion />
      <div className="query-hero-distance" aria-hidden="true" />
      <section id="query-about" className="query-stop query-about" data-query-stop="about" aria-labelledby="query-about-title">
        <div className="query-station-content">
          <h2 id="query-about-title" className="query-station-title">Who Am I</h2>
          <p>{profile.summary}</p>
          <ul className="query-proof-chips query-chips" aria-label="Profile at a glance">
            <li>2026 CS graduate</li>
            <li>3 internships</li>
            <li>{exhibited.length} featured projects</li>
            <li>AI &amp; full-stack engineering</li>
          </ul>
          <p>I’m looking for full-time AI or full-stack roles and freelance AI work.</p>
        </div>
      </section>
      <section id="query-academic" className="query-stop query-academic-station" data-query-stop="study" aria-labelledby="query-academic-title">
        <div className="query-station-content">
          <h2 id="query-academic-title" className="query-station-kicker">Academic Journey</h2>
          <ol className="query-study-path" aria-label="Education milestones">
            {study.map(item => <li key={item.label}>
              <span>{item.date}</span><strong>{item.label}</strong>
              <span>{item.institution}</span>
              {item.label !== 'B.Tech' && <span>{item.result}</span>}
            </li>)}
          </ol>
          <h3 className="query-station-title">B.Tech <span>{study[2].result}</span></h3>
          <p>Computer Science &amp; Engineering, Artificial Intelligence &amp; Machine Learning</p>
        </div>
      </section>
      <section id="query-skills" className="query-stop query-skills" data-query-stop="skills" aria-labelledby="query-skills-title">
        <div className="query-station-content">
          <h2 className="query-station-title" id="query-skills-title">Technical Skills</h2>
          <Skills />
        </div>
      </section>
      <PortStation id="query-work" stop="projects" eyebrow="Featured works" title="Projects" className="port-projects">
          <ProjectGallery projects={queryProjects} />
          <details className="query-all-projects port-archive port-glass" data-port-reveal>
            <summary>View all projects</summary>
            <ul>
              {queryProjects.map(project => <li key={project.slug}><Link prefetch={false} href={`/work/${project.slug}`}>{project.title}</Link></li>)}
              {[...archive, ...earlierPortfolioProjects].map(item => <li key={item.title}>
                {'demo' in item ? <a href={item.demo}>{item.title}</a> : <strong>{item.title}</strong>}
                <p>{item.description}</p>
              </li>)}
            </ul>
          </details>
      </PortStation>
      <PortStation id="query-experience" stop="experience" eyebrow="Work history" title="Experience" className="port-tinted">
        <ol className="port-experience">
          {portfolioTimeline.map((role, index) => <li key={role.title} className="port-timeline-item">
            <i className={index === 0 ? 'port-recent-node' : undefined} aria-hidden="true" />
            <article className="port-glass" data-port-reveal>
              <header>
                <div><h3>{role.title}</h3><p className="port-meta">{role.place}</p></div>
                <span className={`port-badge ${index === 0 ? 'port-bright' : ''}`}>{role.date}</span>
              </header>
              <ul className="port-impact">{role.highlights.map(item => <li key={item}>{item}</li>)}</ul>
              <PortChips items={role.stack} />
            </article>
          </li>)}
        </ol>
      </PortStation>
      <section id="query-certificates" className="query-stop query-certificate-station" data-query-stop="certificates" aria-labelledby="query-certificates-title">
        <div className="query-station-content">
          <h2 className="query-station-title" id="query-certificates-title">Certificates</h2>
          <CertificateWall />
        </div>
      </section>
      <section id="query-contact" className="query-stop query-contact-station" data-query-stop="contact" aria-labelledby="query-contact-title">
        <div className="query-station-content">
          <h2 id="query-contact-title" className="query-station-title">Let’s connect</h2>
          <div className="query-email-line"><a href={`mailto:${profile.email}`}>{profile.email}</a><CopyEmail email={profile.email} /></div>
          <div className="query-contact-links">
            <a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={profile.resume} download>Résumé</a>
          </div>
        </div>
      </section>
      <PortFooter />
    </div>
  );
}
