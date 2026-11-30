#!/usr/bin/env node
// Screenshots each day's live link into shared/shots/ (up to 3 per project) and
// points the day's media.hero and media.gallery at them, so every calendar shows
// the real site instead of generated art.
//
//   cd shared && npm install && npx playwright install chromium   (once)
//   npm run capture                every day with a link
//   npm run capture -- 1 5 14      only these days
//   npm run capture -- --check     list what would change, write nothing
//
// A day with any image you set by hand (any src outside shots/) is never touched.
// Per-app overrides in apps.<app>.media still win in that app.
// Each app's sync step copies shared/shots/ into its static files.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'projects.json');
const shotsDir = join(here, 'shots');
const VIEWPORT = { width: 1600, height: 900 };
const QUALITY = 0.8;
/** Shots per project: the top of the page, then further down or other pages of the same site. */
const FRAMES = 3;

const args = process.argv.slice(2);
const check = args.includes('--check');
const only = new Set(args.filter((a) => /^\d+$/.test(a)).map(Number));

const data = JSON.parse(readFileSync(source, 'utf8'));
const isGenerated = (media) => [media?.hero, ...(media?.gallery ?? [])].every((img) => !img || img.src.startsWith('shots/'));
const targets = data.days.filter((d) => d.link && isGenerated(d.media) && (only.size === 0 || only.has(d.day)));

if (targets.length === 0) {
  console.log('Nothing to capture: no matching day has a link and generated (or empty) media.');
  process.exit(0);
}
if (check) {
  for (const d of targets) console.log(`day ${pad(d.day)}  ${d.link.href}  → up to ${FRAMES} shots in shots/day-${pad(d.day)}*.webp`);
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
  const page = await context.newPage();
  try {
    const frames = await captureFrames(page, d);
    const host = new URL(d.link.href).hostname;
    const images = [];
    for (const [i, frame] of frames.entries()) {
      const file = i === 0 ? `day-${pad(d.day)}.webp` : `day-${pad(d.day)}-${i + 1}.webp`;
      writeFileSync(join(shotsDir, file), await toWebp(encoder, frame.png));
      images.push({ src: `shots/${file}`, alt: `${d.title}: ${frame.what(host)}` });
    }
    // Drop frames left over from an earlier run that found more.
    for (let i = frames.length; i < FRAMES; i++) rmSync(join(shotsDir, `day-${pad(d.day)}-${i + 1}.webp`), { force: true });
    const { gallery: _old, ...rest } = d.media ?? {};
    d.media = { ...rest, hero: images[0], ...(images.length > 1 ? { gallery: images } : {}) };
    changed++;
    console.log(`day ${pad(d.day)}  ${frames.length} shot(s): ${frames.map((f) => f.label).join(', ')}`);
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

/**
 * Frame 1 is the top of the live page. The rest come from scrolling a screen
 * at a time, then from the site's own nav links, skipping any that look the same.
 */
async function captureFrames(page, d) {
  const frames = [];
  const seen = new Set();
  const add = async (label, what) => {
    const png = await page.screenshot({ type: 'png' });
    const hash = createHash('sha1').update(png).digest('hex');
    if (seen.has(hash)) return;
    seen.add(hash);
    frames.push({ png, label, what });
  };
  await open(page, d.link.href);
  await add('top', (host) => `the ${host} home page`);

  for (let screen = 1; frames.length < FRAMES && screen < FRAMES; screen++) {
    const moved = await page.evaluate((y) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max < 300 || scrollY >= max) return false;
      scrollTo(0, Math.min(y, max));
      return scrollY > 0;
    }, VIEWPORT.height * screen);
    if (!moved) break;
    await page.waitForTimeout(900);
    await add(`scroll ${screen}`, (host) => `the ${host} home page, scrolled ${screen === 1 ? 'one screen' : `${screen} screens`} down`);
  }

  // Then the site's own pages and views: nav links, nav buttons and tabs, other same-site links.
  const start = new URL(d.link.href);
  const visit = async (href, label, text) => {
    try {
      await open(page, href);
      await add(label, (host) => `the ${text} page on ${host}`);
    } catch {}
  };
  const links = async (selector) => {
    const found = await page.$$eval(selector, (as) => as.map((a) => ({ href: a.href, text: a.textContent.trim().replace(/[.:]$/, '') })));
    return found.filter(({ href, text }) => {
      const url = new URL(href);
      return text && !/^skip\b/i.test(text) && url.origin === start.origin && url.pathname + url.search !== start.pathname + start.search && !/\/api\/|\.(?!html?$)\w{2,4}$/.test(url.pathname);
    });
  };
  if (frames.length < FRAMES) {
    for (const { href, text } of await links('header a[href], nav a[href]')) {
      if (frames.length >= FRAMES) break;
      await visit(href, new URL(href).pathname, text);
    }
  }
  if (frames.length < FRAMES) {
    await open(page, start.href);
    const skip = /sign|log ?in|log ?out|theme|menu|close|skip|hide|dark|light|search|cart|account/i;
    const controls = page.locator('header button, nav button, [role=tablist] [role=tab]');
    for (let i = 0, n = await controls.count(); i < n && frames.length < FRAMES; i++) {
      const control = controls.nth(i);
      const text = ((await control.textContent()) ?? '').trim();
      if (!/[a-z]{3}/i.test(text) || skip.test(text) || /^home$/i.test(text) || text === d.title || !(await control.isVisible())) continue;
      try {
        await control.click({ timeout: 3000 });
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(1200);
        await add(`click ${text}`, (host) => `the ${text} view on ${host}`);
      } catch {}
    }
  }
  if (frames.length < FRAMES) {
    await open(page, start.href);
    for (const { href, text } of await links('a[href]:not(footer a)')) {
      if (frames.length >= FRAMES) break;
      await visit(href, new URL(href).pathname, text);
    }
  }
  return frames;
}

async function open(page, href) {
  await page.goto(href, { waitUntil: 'load', timeout: 45_000 });
  // Most pages go quiet; apps that keep polling never do, so cap the wait.
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(1500); // let fonts, hero images and entrance effects settle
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
