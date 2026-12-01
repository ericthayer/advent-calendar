import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/**
 * Emits sw.js with the list of every file in the build, so the whole
 * calendar is cached on first visit and works with no network.
 */
function serviceWorker(): Plugin {
  return {
    name: 'advent-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle).filter((file) => !file.endsWith('.map') && file !== 'index.html');
      const copied = walk('public')
        .map((file) => relative('public', file))
        // No dotfiles, video or audio: they are fetched when played, not at install.
        .filter((file) => !file.split(/[\\/]/).some((part) => part.startsWith('.')) && !/\.(mp4|webm|mov|mp3|m4a|ogg|md)$/i.test(file));
      // The two pages are listed by address; Vite adds their HTML after this hook runs.
      const precache = ['./', 'pick/', ...built, ...copied];
      const template = readFileSync('sw-template.js', 'utf8');
      const version = createHash('sha256')
        .update(template)
        .update(readFileSync('index.html'))
        .update(readFileSync('pick/index.html'))
        .update(precache.join('|'))
        .update(copied.map((file) => readFileSync(join('public', file))).join(''))
        .digest('hex')
        .slice(0, 12);
      const source = template
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: {
    target: 'es2022',
    // Two pages: the Tower at the root and the slot machine that picks a calendar at /pick/.
    rollupOptions: { input: { main: 'index.html', pick: 'pick/index.html' } },
  },
});
