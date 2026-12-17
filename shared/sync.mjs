#!/usr/bin/env node
// Copies shared/projects.json into an app as an ES module, so every app
// bundles the same 24 projects without reaching outside its own folder at runtime.
//
//   node ../shared/sync.mjs src/data/projects.generated.ts    typed ES module
//   node ../shared/sync.mjs src/data/projects.generated.js    ES module
//   node ../shared/sync.mjs projects.generated.global.js      classic script: window.SHARED_PROJECTS
//   ... --shots=public/shots                                   also copy shared/shots/ (from capture.mjs) there
//   ... --audio=public/audio                                   also copy shared/audio/ (recorded summaries) there
//   ... --certificate=src/lib/certificate                      also copy shared/certificate/ (quiz certificate) there:
//                                                              .ts as-is for a .ts target, type-stripped .js otherwise
//   ... --credits=src/lib/credits                              also copy shared/credits/ (credits dialog) there, same way
//
// An audio summary needs no JSON edit: drop shared/audio/day-07.mp3 (or .m4a, .ogg, .webm)
// and day 7 gets a Listen button. Setting `audio.src` in projects.json by hand also works.
//
// .ts targets are typed with the interfaces below, so a bad field fails the app's type check.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const target = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
const flag = (name) => process.argv.slice(2).find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const shotsTo = flag('shots');
const audioTo = flag('audio');
const certificateTo = flag('certificate');
const creditsTo = flag('credits');
if (!target) {
  console.error('usage: node shared/sync.mjs <output.ts|output.js|output.global.js>');
  process.exit(1);
}

const source = resolve(dirname(fileURLToPath(import.meta.url)), 'projects.json');
const data = JSON.parse(readFileSync(source, 'utf8'));

if (!Array.isArray(data.days) || data.days.length !== data.calendar?.days) {
  console.error(`projects.json: expected ${data.calendar?.days} days, found ${data.days?.length}`);
  process.exit(1);
}
data.days.forEach((entry, index) => {
  if (entry.day !== index + 1) {
    console.error(`projects.json: entry ${index} has day ${entry.day}, expected ${index + 1}`);
    process.exit(1);
  }
});

delete data.$schema;

// Recorded summaries: shared/audio/day-NN.<ext> fills in `audio` for that day.
const audioDir = resolve(dirname(source), 'audio');
const AUDIO_TYPES = ['mp3', 'm4a', 'ogg', 'webm'];
for (const entry of data.days) {
  if (entry.audio?.src) continue;
  const name = AUDIO_TYPES.map((ext) => `day-${String(entry.day).padStart(2, '0')}.${ext}`).find((file) => existsSync(join(audioDir, file)));
  if (name) entry.audio = { ...(entry.audio ?? {}), src: `audio/${name}` };
}

const TYPES = `export interface ProjectImage {
  src: string;
  alt: string;
}

export interface StoryPart {
  heading: string;
  body: string;
  image?: ProjectImage;
}

export interface Project {
  day: number;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  role: string;
  when: string;
  tags: string[];
  link: { href: string; label: string } | null;
  /** More live URLs for projects with several deployed pieces. Shown after link. */
  extraLinks?: { href: string; label: string }[];
  /** Public source repository. Shown after the live links. */
  repo?: { href: string; label: string };
  /** Recorded summary, filled in from shared/audio/day-NN.mp3 at sync time. */
  audio?: { src: string };
  story: StoryPart[];
  media: { hero?: ProjectImage; gallery?: ProjectImage[] } | null;
  accent: string;
  glyph: string;
  boardwalk: {
    kind: 'shop' | 'snack' | 'game' | 'arcade' | 'ride' | 'tent';
    venue: string;
    landmark?: 'ferris-wheel' | 'sky-glider';
  };
  atlas: {
    kind: string;
    when: string;
    motif: string;
    palette: [string, string, string, string];
    client?: boolean;
  };
  apps?: Partial<Record<'tower' | 'boardwalk' | 'bento', Partial<Omit<Project, 'day' | 'apps'>>>>;
}

export interface ProjectsFile {
  version: 1;
  calendar: { year: number; month: number; days: number; timeZone: string; utcOffsetHours: number; author: string };
  reward: { product: string; url: string; claimUrl: string; offer: string; code: string };
  days: Project[];
}

/** A day's entry with one app's overrides applied. */
export function forApp(entry: Project, app: 'tower' | 'boardwalk' | 'bento'): Project {
  return { ...entry, ...entry.apps?.[app] };
}
`;
const json = JSON.stringify(data, null, 2);
const banner = '// GENERATED from shared/projects.json by shared/sync.mjs. Edit that file, not this one.\n';
const body = target.endsWith('.global.js')
  ? `window.SHARED_PROJECTS = ${json};\n`
  : target.endsWith('.ts') ? `${TYPES}\nconst projects: ProjectsFile = ${json};\n\nexport default projects;\n` : `export default ${json};\n\n/** A day's entry with one app's overrides applied. */\nexport const forApp = (entry, app) => ({ ...entry, ...entry.apps?.[app] });\n`;

const out = resolve(process.cwd(), target);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, banner + body);
console.log(`synced ${data.days.length} projects → ${target}`);

for (const [folder, to] of [['shots', shotsTo], ['audio', audioTo]]) {
  if (!to) continue;
  const from = resolve(dirname(source), folder);
  const dest = resolve(process.cwd(), to);
  rmSync(dest, { recursive: true, force: true });
  if (existsSync(from)) {
    cpSync(from, dest, { recursive: true, filter: (file) => !file.endsWith('README.md') });
    console.log(`copied shared/${folder} → ${to}`);
  }
}

// The quiz certificate and the credits dialog are code, not data: one source each in
// shared/, copied per app.
for (const [folder, to] of [['certificate', certificateTo], ['credits', creditsTo]]) {
  if (!to) continue;
  const from = resolve(dirname(source), folder);
  const dest = resolve(process.cwd(), to);
  const asTs = target.endsWith('.ts');
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  const note = `// GENERATED from shared/${folder}/ by shared/sync.mjs. Edit that folder, not this one.\n`;
  for (const file of readdirSync(from).filter((name) => name.endsWith('.ts'))) {
    const code = readFileSync(join(from, file), 'utf8');
    const out = asTs ? code : stripTypeScriptTypes(code);
    writeFileSync(join(dest, asTs ? file : file.replace(/\.ts$/, '.js')), note + out);
  }
  console.log(`copied shared/${folder} → ${to}${asTs ? '' : ' (types stripped)'}`);
}
