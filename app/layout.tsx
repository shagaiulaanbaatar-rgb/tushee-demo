import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource-variable/manrope';
import '@fontsource/pt-serif/700.css';
import { Brand } from '@/components/ui';
import { Navigation } from '@/components/nav';
import { MarketTicker } from '@/components/market-ticker';
import { themeBootstrap } from '@/lib/theme';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'түшээ.mn | УИХ-ын хараат бус лавлах', template: '%s | түшээ.mn' },
  description: 'Монгол Улсын 2024–2028 оны Улсын Их Хурлын гишүүд, тойрог, хуулийн төслийг эх баримтаар нь харах хараат бус лавлах.',
  applicationName: 'түшээ.mn',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="mn" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }}/></head><body>
    <a className="skip-link" href="#main-content">Үндсэн хэсэг рүү очих</a>
    <MarketTicker/><Navigation/>
    <main id="main-content" tabIndex={-1}>{children}</main>
    <footer className="site-footer"><div className="container footer-inner">
      <div><Brand/><p>Монгол Улсын Их Хурлын талаарх хараат бус лавлах.</p></div>
      <nav className="footer-links" aria-label="Нэмэлт холбоос"><Link href="/feedback/">Иргэдийн санал</Link><Link href="/methodology/">Аргачлал</Link><Link href="/licenses/">Зохиогчийн эрх</Link></nav>
    </div></footer>
  </body></html>;
}
