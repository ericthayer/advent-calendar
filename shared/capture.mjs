#!/usr/bin/env node
// Screenshots each day's live link into shared/shots/ and points the day's
// media.hero at it, so every calendar shows the real site instead of generated art.
//
//   cd shared && npm install && npx playwright install chromium   (once)
//   npm run capture                every day with a link
//   npm run capture -- 1 5 14      only these days
//   npm run capture -- --check     list what would change, write nothing
//
// A media.hero you set by hand (any src outside shots/) is never touched.
// Per-app overrides in apps.<app>.media still win in that app.
// Each app's sync step copies shared/shots/ into its static files.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'projects.json');
const shotsDir = join(here, 'shots');
const VIEWPORT = { width: 1600, height: 900 };
const QUALITY = 0.8;

const args = process.argv.slice(2);
const check = args.includes('--check');
const only = new Set(args.filter((a) => /^\d+$/.test(a)).map(Number));

const data = JSON.parse(readFileSync(source, 'utf8'));
const isGenerated = (hero) => !hero || hero.src.startsWith('shots/');
const targets = data.days.filter((d) => d.link && isGenerated(d.media?.hero) && (only.size === 0 || only.has(d.day)));

if (targets.length === 0) {
  console.log('Nothing to capture: no matching day has a link and a generated (or empty) media.hero.');
  process.exit(0);
}
if (check) {
  for (const d of targets) console.log(`day ${pad(d.day)}  ${d.link.href}  → shots/day-${pad(d.day)}.webp`);
  process.exit(0);
}

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'light' });
// One blank page encodes PNG → WebP with the browser's own encoder, so there is no image dependency.
const encoder = await context.newPage();
mkdirSync(shotsDir, { recursive: true });

let changed = 0;
for (const d of targets) {
  const file = `day-${pad(d.day)}.webp`;
  const page = await context.newPage();
  try {
    await page.goto(d.link.href, { waitUntil: 'load', timeout: 45_000 });
    // Most pages go quiet; apps that keep polling never do, so cap the wait.
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(1500); // let fonts, hero images and entrance effects settle
    const png = await page.screenshot({ type: 'png' });
    const webp = await toWebp(encoder, png);
    writeFileSync(join(shotsDir, file), webp);
    const host = new URL(d.link.href).hostname;
    d.media = { ...(d.media ?? {}), hero: { src: `shots/${file}`, alt: `${d.title}: the ${host} home page` } };
    changed++;
    console.log(`day ${pad(d.day)}  ${(webp.length / 1024).toFixed(0)} KB  ${d.link.href}`);
  } catch (error) {
    console.warn(`day ${pad(d.day)}  skipped: ${error.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }
}
await browser.close();

if (changed) {
  writeFileSync(source, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Updated ${changed} day(s) in shared/projects.json. Run each app's sync (or build) to pick them up.`);
}

async function toWebp(page, png) {
  const base64 = await page.evaluate(async ({ b64, quality }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    canvas.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', quality));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let out = '';
    for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(out);
  }, { b64: png.toString('base64'), quality: QUALITY });
  return Buffer.from(base64, 'base64');
}

function loadPlaywright() {
  for (const base of [process.cwd(), here]) {
    try {
      return createRequire(resolve(base, 'noop.js'))('playwright');
    } catch {}
  }
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    console.error('Playwright not found. Run: cd shared && npm install && npx playwright install chromium');
    process.exit(1);
  }
}

function pad(n) {
  return String(n).padStart(2, '0');
}
