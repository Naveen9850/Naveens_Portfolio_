import Link from 'next/link';
import Image from 'next/image';
import { Github, Layers3, Linkedin, Mail, Phone } from 'lucide-react';
import { archive, earlierPortfolioProjects, projects } from '@/content/projects';
import { degree, earlierEducation, portfolioAbout, portfolioTimeline, profile } from '@/content/profile';
import { CopyEmail, Skills } from './interactions';
import { ProjectGallery } from './project-gallery';
import { CertificateWall } from './certificate-wall';
import { PortMotion } from './port-motion';
import { PortFooter } from './port-footer';
import { PortChips, PortStation } from './port-frame';
import { PortContactForm } from './port-contact';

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
const contactLinks = [
  { title: 'Email', href: `mailto:${profile.email}`, value: profile.email, Icon: Mail },
  { title: 'Phone', ...profile.publicPhone, Icon: Phone },
  { title: 'LinkedIn', href: profile.linkedin, value: 'linkedin.com/in/naveenm', Icon: Linkedin },
  { title: 'GitHub', href: profile.github, value: 'github.com/Naveen9850', Icon: Github },
];

export function Chapters() {
  return (
    <div className="query-chapters">
      <PortMotion />
      <div className="query-hero-distance" aria-hidden="true" />
      <PortStation id="query-about" stop="about" eyebrow="Behind the code" title="Who Am I">
        <div className="port-about-grid">
          <figure className="port-avatar-card port-glass" data-port-reveal>
            <div className="port-avatar">
              <Image src="/media/portfolio-avatar.webp" width={406} height={900} alt="Portrait of Naveen Mustipalli"
                sizes="(max-width: 760px) 200px, 260px" />
            </div>
            <figcaption className="port-badge port-bright"><Layers3 size={16} aria-hidden="true" /> AI/ML Engineer</figcaption>
          </figure>
          <article className="port-intro port-glass" data-port-reveal>
            <h3 className="port-gradient-text">{profile.name}</h3>
            <p>I’m a 2026 computer science graduate who builds <strong>LLM-powered agents and retrieval systems</strong>, from the FastAPI backend and vector search to the React interface.</p>
            <p>I’ve fine-tuned open-source models with QLoRA and evaluated prompts for accuracy and reliability. I’m looking for full-time AI or full-stack roles and freelance AI work.</p>
            <dl className="port-about-facts">
              <div><dt>CGPA</dt><dd>{degree.result}</dd></div>
              <div><dt>Location</dt><dd>{portfolioAbout.location}</dd></div>
              <div><dt>Status</dt><dd className="port-live"><i aria-hidden="true" />{portfolioAbout.availability}</dd></div>
              <div><dt>Focus</dt><dd>{portfolioAbout.focus}</dd></div>
            </dl>
            <PortChips items={portfolioAbout.specialties} />
            <p className="port-spoken-languages">{portfolioAbout.spokenLanguages.join(' · ')}</p>
          </article>
        </div>
      </PortStation>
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
      <PortStation id="query-skills" stop="skills" eyebrow="Arsenal & expertise" title="Technical Skills" className="port-tinted">
        <Skills />
      </PortStation>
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
      <PortStation id="query-certificates" stop="certificates" eyebrow="Learning record" title="Certificates">
        <CertificateWall />
        <p className="port-certificate-note" data-port-reveal>Certified participant in AI-Quest, a national technical symposium.</p>
      </PortStation>
      <PortStation id="query-contact" stop="contact" eyebrow="Get in touch" title="Let’s connect" className="port-tinted">
        <div className="port-contact-grid">
          <div className="port-contact-details">
            <p data-port-reveal>I’m open to full-time AI and full-stack roles, freelance AI work, and project collaborations.</p>
            <div className="port-contact-links">
              {contactLinks.map(({ title, href, value, Icon }) => <a className="port-glass" data-port-reveal href={href} key={title}>
                <span className="port-icon"><Icon size={20} aria-hidden="true" /></span>
                <span><span className="port-meta">{title}</span><strong>{value}</strong></span>
              </a>)}
            </div>
            <div className="port-contact-actions"><CopyEmail email={profile.email} /><a href={profile.resume} download>Download résumé</a></div>
          </div>
          <PortContactForm email={profile.email} />
        </div>
      </PortStation>
      <PortFooter />
    </div>
  );
}
