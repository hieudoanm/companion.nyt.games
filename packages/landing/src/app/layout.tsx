import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import { siteName, siteTagline, siteUrl } from '@/lib/site';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('nytgames-theme');if(!t){t='nytgames-dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/@companion.nyt.games/workspace';
const BASE = process.env.NODE_ENV === 'production' ? '/@companion.nyt.games/workspace' : '';
const LOGO = process.env.NODE_ENV === 'production' ? '/@companion.nyt.games/workspace/logo.svg' : '/logo.svg';
const NAV_LINKS = [
  { label: 'Docs', href: '/docs/', icon: 'book' },
  { label: 'Downloads', href: '/downloads/', icon: 'download' },
];

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? siteUrl),
  title: {
    default: `${siteName} — ${siteTagline}`,
    template: `%s | ${siteName}`,
  },
  description:
    'A browser extension that enhances the NYT Games daily puzzles with local stats and streak tracking — all client-side, no account needed.',
  manifest: `${BASE}/manifest.json`,
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: '16x16 32x32 48x48 256x256' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
      { url: `${BASE}/logo.svg`, type: 'image/svg+xml' },
    ],
    apple: [{ url: `${BASE}/logo.png`, sizes: '420x420' }],
  },
  keywords: ['NYT Games', 'Wordle', 'Connections', 'Strands', 'Spelling Bee', 'browser extension'],
  authors: [{ name: 'hieudoan', url: 'https://github.com/hieudoanm' }],
  category: 'games',
  alternates: {
    languages: {
      en: siteUrl,
      'x-default': siteUrl,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: `${siteName} — ${siteTagline}`,
    description:
      'A browser extension that enhances the NYT Games daily puzzles with local stats and streak tracking — all client-side, no account needed.',
    url: siteUrl,
    type: 'website',
    siteName,
    images: [`${BASE}/og.png`],
  },
  twitter: {
    card: 'summary',
    title: `${siteName} — ${siteTagline}`,
    description:
      'A browser extension that enhances the NYT Games daily puzzles with local stats and streak tracking — all client-side, no account needed.',
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: siteName,
      url: siteUrl,
      description: siteTagline,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'NYT Games Companion',
      applicationCategory: 'BrowserApplication',
      description:
        'Browser extension that enhances the NYT Games daily puzzles with local stats and streak tracking.',
      url: siteUrl,
      codeRepository: GITHUB,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <html
      lang='en'
      data-theme='nytgames-dark'
      suppressHydrationWarning
      className={`h-full scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
      <body className='flex min-h-full flex-col'>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <Navbar name='NYT Games Companion' logoSrc={LOGO} links={NAV_LINKS} githubUrl={GITHUB} />
        <main className='flex-1'>{children}</main>
        <Footer name='NYT Games Companion' tagline='Browser extension · MIT' githubUrl={GITHUB} />
      </body>
    </html>
  );
};

export default RootLayout;
