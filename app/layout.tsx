import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/pt-serif/700.css';
import { Brand } from '@/components/ui';
import { Navigation } from '@/components/nav';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'түшээ.mn | УИХ-ын хараат бус лавлах', template: '%s | түшээ.mn' },
  description: 'Монгол Улсын 2024–2028 оны Улсын Их Хурлын гишүүд, тойрог, хуулийн төслийг эх баримтаар нь харах хараат бус лавлах.',
  applicationName: 'түшээ.mn',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="mn"><body>
    <a className="skip-link" href="#main-content">Үндсэн хэсэг рүү очих</a>
    <Navigation/>
    <main id="main-content" tabIndex={-1}>{children}</main>
    <footer className="site-footer"><div className="container footer-inner">
      <div><Brand/><p>Монгол Улсын Их Хурлын талаарх хараат бус лавлах.</p></div>
      <nav className="footer-links" aria-label="Нэмэлт холбоос"><Link href="/methodology/">Аргачлал ба эх сурвалж</Link><Link href="/members/">Гишүүд</Link><Link href="/bills/">Хууль, төсөл</Link></nav>
    </div></footer>
  </body></html>;
}
