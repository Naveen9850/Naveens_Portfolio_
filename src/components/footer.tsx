import { ArrowDownToLine, ArrowUp, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '@/content/profile';
import { Monogram } from './brand';

export function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap">
        <div className="footer-main">
          <div>
            <div className="section-label"><span className="signal-dot" /> Contact</div>
            <h2>Let’s build something <em>meaningful.</em></h2>
            <a className="footer-email" href={`mailto:${profile.email}`}><Mail size={18} aria-hidden="true" />{profile.email}<ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <Monogram className="footer-monogram" />
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Naveen Mustipalli</span>
          <div className="footer-links">
            <a href={profile.github}><Github size={16} aria-hidden="true" /> GitHub</a>
            <a href={profile.linkedin}><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>
            <a href={profile.resume} download><ArrowDownToLine size={16} aria-hidden="true" /> Résumé</a>
          </div>
          <a className="back-top" href="#page-top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
