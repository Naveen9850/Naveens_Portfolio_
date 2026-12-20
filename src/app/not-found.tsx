import Link from 'next/link';

export default function NotFound() {
  return <section className="wrap not-found"><span className="section-label">404</span><h1>Page not found.</h1><Link className="button button-light" href="/#query-work">Return to selected work</Link></section>;
}
