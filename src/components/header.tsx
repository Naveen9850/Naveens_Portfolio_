'use client';

import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Monogram } from './brand';

const links = [{ id: 'work', label: 'Work' }, { id: 'about', label: 'About' }, { id: 'experience', label: 'Experience' }];

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const path = usePathname();
  const open = openMenu === path;
  const sectionUrl = (id: string) => path === '/classic' ? `/classic#${id}` : `/#query-${id}`;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && open) {
        setOpenMenu(null);
        document.getElementById('menu-toggle')?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link className="brand" href="/" aria-label="Naveen Mustipalli home" onClick={() => setOpenMenu(null)}>
          <Monogram /><span>Naveen<br />Mustipalli</span>
        </Link>
        <nav aria-label="Main navigation" className={open ? 'nav-links nav-open' : 'nav-links'} id="site-nav">
          {links.map((link) => <Link key={link.id} href={sectionUrl(link.id)} onClick={() => setOpenMenu(null)}>{link.label}</Link>)}
          <Link className="mobile-contact" href={sectionUrl('contact')} onClick={() => setOpenMenu(null)}>Contact</Link>
        </nav>
        <Link className="nav-contact" href={sectionUrl('contact')}>Get in touch <ArrowUpRight size={15} aria-hidden="true" /></Link>
        <button id="menu-toggle" className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpenMenu(open ? null : path)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}
