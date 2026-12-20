import { Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '@/content/profile';

export function PortFooter() {
  return <footer className="port-footer">
    <a href="#query-top" className="port-footer-logo" aria-label="Naveen Mustipalli, back to top">NM<span>.</span></a>
    <p>{profile.role}</p>
    <div className="port-footer-links">
      <a href={profile.github} aria-label="GitHub"><Github size={19} aria-hidden="true" /></a>
      <a href={profile.linkedin} aria-label="LinkedIn"><Linkedin size={19} aria-hidden="true" /></a>
      <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={19} aria-hidden="true" /></a>
    </div>
    <small>© 2026 Naveen Mustipalli</small>
  </footer>;
}
