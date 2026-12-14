import type { Metadata } from 'next';
import '@fontsource-variable/geist';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './globals.css';
import './portfolio-palette.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { profile } from '@/content/profile';
import { indexable, siteUrl } from '@/content/site';

const description = 'Naveen Mustipalli, AI and Full Stack Engineer. Explore multi-agent retrieval, test-driven applications, computer vision and backend engineering.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Naveen Mustipalli — AI & Full Stack Engineer', template: '%s | Naveen Mustipalli' },
  description,
  alternates: { canonical: '/' },
  robots: { index: indexable, follow: indexable },
  openGraph: { type: 'website', title: 'Beyond the Interface — Naveen Mustipalli', description, images: [{ url: '/media/og.webp', width: 1200, height: 630, alt: 'Beyond the Interface and the original titanium Signal Core' }] },
  twitter: { card: 'summary_large_image', title: 'Beyond the Interface — Naveen Mustipalli', description, images: ['/media/og.webp'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: profile.name, url: siteUrl, jobTitle: profile.role, sameAs: [profile.github, profile.linkedin] };
  return (
    <html lang="en" id="page-top">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replaceAll('<', '\\u003c') }} />
      </body>
    </html>
  );
}
