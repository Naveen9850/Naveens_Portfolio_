import { ArrowDownToLine, ArrowUpRight, BrainCircuit, Braces, Cloud, CodeXml, Hexagon, Users } from 'lucide-react';
import { additionalExperience, credentials, earlierEducation, experience, portfolioSkillGroups, profile } from '@/content/profile';

const skillIcons = { ai: BrainCircuit, languages: CodeXml, frameworks: Braces, cloud: Cloud, blockchain: Hexagon, team: Users };
const degree = experience[2];

export function PortfolioSkills() {
  return (
    <section id="skills" className="profile-panel profile-skills" aria-labelledby="skills-title">
      <header className="profile-heading">
        <h2 id="skills-title">Technical skills<em>.</em></h2>
        <a className="cut-link" href="#studio-work">See the projects <ArrowUpRight size={16} aria-hidden="true" /></a>
      </header>
      <div className="profile-skill-grid">
        {portfolioSkillGroups.map(({ id, name, items }) => {
          const Icon = skillIcons[id];
          return <article key={id}>
            <h3><Icon size={23} strokeWidth={1.65} aria-hidden="true" />{name}</h3>
            <ul aria-label={name}>{items.map(item => <li key={item}>{item}</li>)}</ul>
          </article>;
        })}
      </div>
    </section>
  );
}

export function PortfolioBackground() {
  return (
    <div className="profile-panel profile-background">
      <section id="experience" aria-labelledby="experience-title">
        <header className="profile-heading">
          <h2 id="experience-title">Experience<em>.</em></h2>
          <a className="cut-link" href={profile.resume} download>Download résumé <ArrowDownToLine size={16} aria-hidden="true" /></a>
        </header>
        <ul className="profile-experience">
          {experience.slice(0, 2).map(item => <li key={item.title}>
            <p className="profile-date">{item.date}</p><h3>{item.title}</h3><strong>{item.place}</strong><p>{item.description}</p>
          </li>)}
          {additionalExperience.map(item => <li key={item.title}>
            <h3>{item.title}</h3><strong>{item.place}</strong><p>{item.description}</p>
          </li>)}
        </ul>
      </section>
      <section id="education" aria-labelledby="education-title">
        <h2 id="education-title">Education<em>.</em></h2>
        <ol className="profile-education">
          <li><p className="profile-date">{degree.date}</p><h3>{degree.title}</h3><p>{degree.place}</p><p>{degree.description}</p></li>
          {earlierEducation.map(item => <li key={item.title}>
            <p className="profile-date">{item.date}</p><h3>{item.title}</h3><p>{item.institution}</p><p>{item.result}</p>
          </li>)}
        </ol>
      </section>
      <section id="achievements" aria-labelledby="credentials-title">
        <h2 id="credentials-title">Certificates<em>.</em></h2>
        <ul className="profile-credentials" id="certificates">
          {credentials.map(item => <li key={item.title}>
            <h3>{item.title}</h3>{item.issuer && <strong>{item.issuer}</strong>}<p>{item.description}</p>
          </li>)}
        </ul>
        <p className="profile-symposium">Also participated in AI-Quest, a national technical symposium.</p>
      </section>
    </div>
  );
}
