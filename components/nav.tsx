'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Brand, Icon } from './ui';
import { SiteSearch } from './site-search';
import { ThemeSwitch } from './theme-switch';

const links = [
  { label: 'Миний тойрог', shortLabel: 'Тойрог', href: '/districts/', icon: 'pin' },
  { label: 'Гишүүд', shortLabel: 'Гишүүд', href: '/members/', icon: 'users' },
  { label: 'Хууль, төсөл', shortLabel: 'Хууль', href: '/bills/', icon: 'file' },
  { label: 'Харьцуулах', shortLabel: 'Жиших', href: '/compare/', icon: 'scale' },
  { label: 'Түшээ эрэмбэ', shortLabel: 'Эрэмбэ', href: '/ranking/', icon: 'trophy' },
  { label: 'Иргэдийн санал', shortLabel: 'Санал', href: '/feedback/', icon: 'feedback' },
];

export function Navigation() {
  const pathname = usePathname();
  const active = (href: string) => (`${pathname.replace(/\/$/, '')}/`).startsWith(href);
  return <header className="site-header">
    <div className="container header-inner">
      <Brand/>
      <div className="header-actions"><ThemeSwitch/><SiteSearch/></div>
      <nav aria-label="Үндсэн цэс" className="site-nav">
        {links.map(link => <Link key={link.href} href={link.href} aria-current={active(link.href) ? 'page' : undefined}>
          <Icon name={link.icon} size={18}/><span className="nav-wide">{link.label}</span><span className="nav-compact">{link.shortLabel}</span>
        </Link>)}
      </nav>
    </div>
  </header>;
}
