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
    <div className="port-pin">
      <div className="port-container">
        <header className="port-section-head">
          <p className="port-eyebrow"><i aria-hidden="true" />{eyebrow}</p>
          <h2 id={`${id}-title`}>{title}<span aria-hidden="true">.</span></h2>
        </header>
        <div className="port-scene-window">
          <div className="port-scene-panel">
            <div className="port-scene-content">{children}</div>
          </div>
        </div>
      </div>
      <div className="port-scene-sweep" aria-hidden="true" />
    </div>
  </section>;
}

export function PortChips({ items }: { items: readonly string[] }) {
  return <ul className="port-chips">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}
