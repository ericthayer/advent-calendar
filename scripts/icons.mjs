// Renders the PNG app icons from public/icons/icon.svg. Run: npm run icons
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const svg = readFileSync('public/icons/icon.svg');
const sizes = { 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 };

for (const [name, size] of Object.entries(sizes)) {
  await sharp(svg, { density: 300 }).resize(size, size).png().toFile(`public/icons/${name}`);
}

// Maskable: the same picture with a safe margin, since launchers crop to a circle.
await sharp(svg, { density: 300 })
  .resize(384, 384)
  .extend({ top: 64, bottom: 64, left: 64, right: 64, background: '#dfdfd6' })
  .png()
  .toFile('public/icons/icon-maskable-512.png');
