// No bundler: sync the shared projects, then copy the static page into dist/.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

execSync('node ../shared/sync.mjs projects.generated.global.js', { cwd: root, stdio: 'inherit' });

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const file of readdirSync(root)) {
  if (/\.(html|css|js)$/.test(file)) cpSync(join(root, file), join(dist, file));
}
if (existsSync(join(root, 'img'))) cpSync(join(root, 'img'), join(dist, 'img'), { recursive: true });
console.log('Built bento → dist/');
