import type { Metadata } from 'next';
import type { FC } from 'react';
import {
  PiBrowser,
  PiDeviceMobile,
  PiDownloadSimple,
  PiLightning,
  PiNewspaper,
  PiShieldCheck,
} from 'react-icons/pi';

import CTA from '@/components/molecules/CTA';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import LoginDemo from '@/components/demo/LoginDemo';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const FEATURES: Feature[] = [
  {
    title: 'Game pages, enhanced',
    body: 'Wordle, Connections, Strands, Spelling Bee and the Mini get small quality-of-life touches — cleaner result sheets and streak surfaces in the NYT Games palette.',
    icon: PiBrowser,
  },
  {
    title: 'Stats and streaks, local',
    body: 'Results and streaks across the daily games are tracked in the browser itself — no NYT account, no server, nothing leaves the device.',
    icon: PiNewspaper,
  },
  {
    title: 'Zero overhead',
    body: 'Tiny content scripts that only run on the game pages. No background scripts, no network requests, no extra permissions.',
    icon: PiLightning,
  },
  {
    title: 'Mobile apps, too',
    body: 'The same site ships as a Tauri app for Android and iOS — run pnpm --filter @@companion.nyt.games/workspace/tauri tauri:android:dev or pnpm --filter @@companion.nyt.games/workspace/tauri tauri:ios:dev to build and install it on a device.',
    icon: PiDeviceMobile,
  },
  {
    title: 'Manifest V2 + V3',
    body: 'Ships both builds from the same source: MV3 for modern Chrome and Edge, MV2 for Firefox and legacy browsers.',
    icon: PiShieldCheck,
  },
];

const HomePage: FC = () => {
  return (
    <>
      <Hero
        title={
          <>
            A better <span className='text-primary'>NYT Games</span>, one page at a time
          </>
        }
        description='A browser extension that enhances the NYT Games daily puzzles with local stats and streak tracking, plus Tauri mobile apps for Android and iOS.'
        primary={{ label: 'Get the extension', href: '/downloads/', icon: PiDownloadSimple }}
        secondary={{
          label: "Play today's games",
          href: 'https://www.nytimes.com/games/',
          external: true,
          icon: PiNewspaper,
        }}
        stats={[
          { value: '5+', label: 'games covered' },
          { value: 'MV2+V3', label: 'manifest builds' },
          { value: '0', label: 'network requests' },
        ]}>
        <LoginDemo />
      </Hero>
      <Features
        title='What’s inside'
        description='Small tools for the games we all play.'
        features={FEATURES}
      />
      <CTA
        title='Ready when you are'
        description='Install the extension in seconds — stats and streaks for every daily puzzle.'
        primary={{ label: 'Downloads', href: '/downloads/', icon: PiDownloadSimple }}
        secondary={{
          label: "Today's games",
          href: 'https://www.nytimes.com/games/',
          external: true,
          icon: PiNewspaper,
        }}
      />
    </>
  );
};

export default HomePage;
