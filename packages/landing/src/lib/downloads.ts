import { repositoryUrl } from './site';

export const releaseDownloadUrl = (asset: string): string =>
  `${repositoryUrl}/releases/latest/download/${asset}`;

export const releasePageUrl = `${repositoryUrl}/releases/latest`;

export interface DownloadLink {
  label: string;
  href: string;
}

export interface DownloadItem {
  platform: string;
  description: string;
  links: DownloadLink[];
}

export const browserExtensionDownloads: DownloadItem[] = [
  {
    platform: 'Chromium',
    description:
      'Chrome, Edge, Brave and other Chromium browsers — Manifest V3. Self-signed .crx or load the .zip unpacked.',
    links: [
      {
        label: 'Chrome (.crx)',
        href: releaseDownloadUrl('extension-browser-nyt-games-v3.crx'),
      },
      {
        label: 'Zip (.zip)',
        href: releaseDownloadUrl('extension-browser-nyt-games-v3.zip'),
      },
    ],
  },
  {
    platform: 'Firefox',
    description:
      'Mozilla Firefox (Gecko) — Manifest V2 .xpi for Firefox, with the same build also available as a zip.',
    links: [
      {
        label: 'Firefox (.xpi)',
        href: releaseDownloadUrl('extension-browser-nyt-games-v2.xpi'),
      },
      {
        label: 'Zip (.zip)',
        href: releaseDownloadUrl('extension-browser-nyt-games-v2.zip'),
      },
    ],
  },
  {
    platform: 'Safari',
    description: 'Safari on macOS — WebExtension build.',
    links: [
      {
        label: 'Safari (.zip)',
        href: releaseDownloadUrl('extension-browser-nyt-games-safari.zip'),
      },
    ],
  },
];

export const mobileAppDownloads: DownloadItem[] = [
  {
    platform: 'Android',
    description: 'Tauri app for NYT Games — debug APK for sideloading.',
    links: [
      {
        label: 'Android (.apk)',
        href: releaseDownloadUrl('nyt-games-android.apk'),
      },
    ],
  },
  {
    platform: 'iOS',
    description:
      'Tauri app for NYT Games — unsigned archive; install via Xcode or Apple Configurator.',
    links: [
      {
        label: 'iOS (.zip)',
        href: releaseDownloadUrl('nyt-games-ios.zip'),
      },
    ],
  },
];
