import type { ReactNode } from 'react';

export function PortStation({ id, stop, eyebrow, title, children, className = '' }: {
  id: string;
  stop: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return <section id={id} className={`query-stop port-station ${className}`} data-query-stop={stop} aria-labelledby={`${id}-title`}>
    <div className="port-container">
      <header className="port-section-head" data-port-reveal>
        <p className="port-eyebrow"><i aria-hidden="true" />{eyebrow}</p>
        <h2 id={`${id}-title`}>{title}<span aria-hidden="true">.</span></h2>
      </header>
      {children}
    </div>
  </section>;
}

export function PortChips({ items }: { items: readonly string[] }) {
  return <ul className="port-chips">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}
