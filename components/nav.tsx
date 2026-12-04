'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { Brand, Icon } from './ui';

const links = [
  { label: 'Нүүр', href: '/' },
  { label: 'Миний тойрог', href: '/districts/' },
  { label: 'Гишүүд', href: '/members/' },
  { label: 'Харьцуулах', href: '/compare/' },
];

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => href === '/' ? pathname === '/' : (`${pathname.replace(/\/$/, '')}/`).startsWith(href);
  return <header className="site-header">
    <div className="container header-inner">
      <Brand/>
      <button className="icon-button nav-toggle" aria-label={open ? 'Цэс хаах' : 'Цэс нээх'} aria-expanded={open} aria-controls="site-nav" type="button" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'}/></button>
      <nav id="site-nav" aria-label="Үндсэн цэс" className={`site-nav${open ? ' is-open' : ''}`}>
        {links.map(link => <Link key={link.href} href={link.href} aria-current={active(link.href) ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}</Link>)}
        <Link href="/methodology/" className="nav-source" aria-current={active('/methodology/') ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name="book" size={17}/>Аргачлал</Link>
      </nav>
    </div>
  </header>;
}
