import { chmod, cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

const buildDir = '.build';
const distDir = 'dist';
const v2Dir = join(distDir, 'v2');
const v3Dir = join(distDir, 'v3');

await rm(buildDir, { recursive: true, force: true });
await rm(distDir, { recursive: true, force: true });
await mkdir(buildDir, { recursive: true });
await mkdir(join(distDir, 'lib'), { recursive: true });

await Promise.all([
  build({
    entryPoints: ['src/lib/api.ts'],
    bundle: true,
    platform: 'neutral',
    format: 'esm',
    outfile: join(distDir, 'lib/api.js'),
    sourcemap: true,
  }),
  build({
    entryPoints: ['src/cli.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: join(distDir, 'cli.js'),
    sourcemap: true,
    banner: { js: '#!/usr/bin/env node' },
  }),
  build({
    entryPoints: ['src/content/index.ts'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    outfile: join(buildDir, 'content.js'),
    sourcemap: true,
  }),
  build({
    entryPoints: ['src/background.ts'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    outfile: join(buildDir, 'background.js'),
    sourcemap: true,
  }),
]);

for (const targetDir of [v2Dir, v3Dir]) {
  await mkdir(targetDir, { recursive: true });
  await cp(join(buildDir, 'content.js'), join(targetDir, 'content.js'));
  await cp(join(buildDir, 'background.js'), join(targetDir, 'background.js'));
  await cp('public/icons', join(targetDir, 'icons'), { recursive: true });
}
await cp('public/manifest/v2/manifest.json', join(v2Dir, 'manifest.json'));
await cp('public/manifest/v3/manifest.json', join(v3Dir, 'manifest.json'));
await chmod(join(distDir, 'cli.js'), 0o755);

console.log('Built dist/cli.js, dist/lib/api.js, dist/v2, and dist/v3');
