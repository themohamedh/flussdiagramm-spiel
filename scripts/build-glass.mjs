import { execFileSync } from 'node:child_process';
import { cp, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const at = (name) => fileURLToPath(new URL('../' + name, import.meta.url));
await mkdir(at('glass-assets'), { recursive: true });
await build({
  entryPoints: [at('design/liquid-glass/entry.tsx')],
  bundle: true,
  minify: true,
  jsx: 'automatic',
  format: 'esm',
  platform: 'browser',
  target: ['es2022', 'safari16.4'],
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: at('glass-assets/original-glass.js'),
  banner: { js: '/* Liquid Glass UI by Bilal Abdullah Gürşen (MIT). See LICENSE-liquid-glass.txt. */' }
});
execFileSync(process.execPath, [
  at('node_modules/@tailwindcss/cli/dist/index.mjs'),
  '-i', at('design/liquid-glass/input.css'),
  '-o', at('glass-assets/original-glass.css'),
  '--minify'
], { cwd: at(''), stdio: 'inherit' });

await cp(at('design/liquid-glass/vendor/LICENSE'), at('glass-assets/LICENSE-liquid-glass.txt'));
await cp(at('glass-assets'), at('Flussdiagramm/glass-assets'), { recursive: true });
