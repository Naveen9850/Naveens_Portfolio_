'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';

export function PortContactForm({ email }: { email: string }) {
  const [draft, setDraft] = useState('');
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get('name')).trim();
    const reply = String(values.get('email')).trim();
    const message = String(values.get('message')).trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${reply}`);
    setDraft(`mailto:${email}?subject=${subject}&body=${body}`);
  }

  return <form className="port-contact-form port-glass" onSubmit={prepare} onChange={() => { if (draft) setDraft(''); }} data-port-reveal>
    <h3>Write a message</h3>
    <div className="port-field"><label htmlFor="port-name">Your name</label><input id="port-name" name="name" autoComplete="name" required maxLength={100} /></div>
    <div className="port-field"><label htmlFor="port-email">Your email</label><input id="port-email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
    <div className="port-field"><label htmlFor="port-message">Message</label><textarea id="port-message" name="message" rows={5} maxLength={1500} required /></div>
    <button className="port-button" type="submit"><Mail size={17} aria-hidden="true" /> Prepare email</button>
    <p className="port-mail-status" role="status">{draft ? 'Your draft is ready to send from your email app.' : 'Opens a draft in your email app for you to send.'}</p>
    {draft && <a href={draft} className="port-open-draft">Open email app <ArrowUpRight size={17} aria-hidden="true" /></a>}
  </form>;
}
