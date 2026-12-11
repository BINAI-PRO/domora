import { cp, mkdir, access, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = [
  'media/por-que-domora-final.mp4', 'media/recorrido.mp4', 'media/introduccion.gif',
  'media/introduccion.mp4', 'media/intro-poster.jpg',
  'media/por-que-domora-final-poster.jpg', 'media/recorrido-poster.jpg',
  'media/domora-connectivity-original-logo.png',
  'brand/logo-horizontal.png', 'brand/symbol.png', 'brand/binai.png', 'fonts/manrope-variable.ttf',
  ...['security', 'resources', 'heritage', 'community'].map(name => `icons/${name}.svg`),
  ...Array.from({ length: 9 }, (_, index) => `screens/app-${String(index + 1).padStart(2, '0')}.png`),
];
for (const asset of assets) await access(path.join(root, 'public', asset));
await mkdir(path.join(root, 'dist'), { recursive: true });
for (const file of ['index.html', 'styles.css', 'main.js']) await copyFile(path.join(root, file), path.join(root, 'dist', file));
await cp(path.join(root, 'public'), path.join(root, 'dist'), { recursive: true });
console.log('Build completado: página y recursos en dist/. El servidor atiende /api/demo.');
