import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const dir = join(root, 'dist');
const images = ['cover.webp', 'author.webp', 'vetto.webp', 'favicon.webp'];
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const address = process.env.SITE_URL || (host && 'https://' + host);
let html = await readFile(join(root, 'index.html'), 'utf8');

// На Vercel у карточки ссылки должен быть полный адрес обложки.
if (address) {
  const base = new URL(address);
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password ||
      base.search || base.hash || base.pathname !== '/') {
    throw new Error('В SITE_URL укажите адрес сайта с https:// без дополнительных параметров и путей.');
  }
  const cover = new URL('img/cover.webp', base).href;
  const anchor = '<meta property="og:type"';
  if (!html.includes(anchor) || !html.includes('content="img/cover.webp"')) {
    throw new Error('Проверьте метатеги og:type и og:image в index.html.');
  }
  html = html.replaceAll('content="img/cover.webp"', 'content="' + cover + '"')
    .replace(anchor, '<link rel="canonical" href="' + base.href + '">\n  ' +
      '<meta property="og:url" content="' + base.href + '">\n  ' + anchor);
}

await mkdir(join(dir, 'img'), {recursive: true});
for (const name of images) {
  await copyFile(join(root, 'img', name), join(dir, 'img', name));
}
await writeFile(join(dir, 'index.html'), html, 'utf8');
console.log('Готово: dist/index.html и ' + images.length + ' изображения.');
