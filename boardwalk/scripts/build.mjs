// Zero-bundler build: tsc → native ES modules, CSS concat, vendored GSAP,
// self-hosted fonts, and a service worker stamped with the precache list.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { skaterAtlas } from './skater-art.mjs';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit' });

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// 1. TypeScript → dist/js (app) and dist/sw.js (worker)
run('npx tsc -p tsconfig.json');
run('npx tsc -p tsconfig.sw.json');

// 2. Static shell
cpSync(join(root, 'public'), dist, { recursive: true });

// Original skater artwork, coloured at build time for a single cacheable PNG.
const { config } = await import('../dist/js/config.js');
const { BOARDWALK_PALETTE } = await import('../dist/js/lib/boardwalk-palette.js');
mkdirSync(join(dist, 'art'), { recursive: true });
writeFileSync(join(dist, 'art/skater.png'), skaterAtlas({ ...BOARDWALK_PALETTE, ...config.player.palette }));

// Preview builds allow #dec-N time travel on any host (for review links).
if (process.env.BW_PREVIEW === '1') {
  const html = join(dist, 'index.html');
  writeFileSync(html, readFileSync(html, 'utf8').replace('<html lang="en">', '<html lang="en" data-preview="true">'));
}

// 3. CSS: tokens → base → components, one cacheable file
const cssOrder = ['tokens', 'base', 'components/app', 'components/hud', 'components/world', 'components/santa-cruz', 'components/booth', 'components/player', 'components/trivia', 'components/showcase', 'components/reward', 'components/intro', 'components/surf', 'components/credits'];
const css = cssOrder.map((f) => `/* ${f}.css */\n${readFileSync(join(root, 'styles', `${f}.css`), 'utf8')}`).join('\n');
writeFileSync(join(dist, 'app.css'), css);

// 4. GSAP: wrap the UMD build as an ES module so the import map can resolve it
const gsapUmd = readFileSync(join(root, 'node_modules/gsap/dist/gsap.min.js'), 'utf8');
mkdirSync(join(dist, 'vendor'), { recursive: true });
// The UMD writes exports to `this.window`; give it a holder instead of the
// read-only global so it runs in strict module scope.
writeFileSync(
  join(dist, 'vendor/gsap.mjs'),
  `const __umd = {};\n(function () {\n${gsapUmd}\n}).call(__umd);\nconst gsap = __umd.window.gsap;\nexport { gsap };\nexport default gsap;\n`,
);

// 5. Fonts (latin subsets only)
mkdirSync(join(dist, 'fonts'), { recursive: true });
for (const [pkg, file] of [
  ['press-start-2p', 'press-start-2p-latin-400-normal.woff2'],
  ['pixelify-sans', 'pixelify-sans-latin-400-normal.woff2'],
  ['pixelify-sans', 'pixelify-sans-latin-700-normal.woff2'],
]) {
  cpSync(join(root, 'node_modules/@fontsource', pkg, 'files', file), join(dist, 'fonts', file));
}

// 6. Service worker precache
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
// Audio summaries stream when played, so they stay out of the install.
const files = walk(dist).filter((f) => !f.endsWith('sw.js') && !/[\\/]audio[\\/]/.test(f));
const hash = createHash('sha256');
for (const f of files.sort()) hash.update(readFileSync(f));
const version = hash.digest('hex').slice(0, 10);
const precache = ['./', ...files.map((f) => `./${relative(dist, f).split('\\').join('/')}`)];
const swPath = join(dist, 'sw.js');
const sw = readFileSync(swPath, 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace("['__PRECACHE__']", JSON.stringify(precache));
writeFileSync(swPath, sw);

console.log(`Built ${precache.length} precached assets · version ${version}`);
