import assert from 'node:assert/strict';
import { access, readdir, readFile, stat } from 'node:fs/promises';
import { categories, games } from '../games.js';
import { roundedFontFile, roundedFontText, woff2Codepoints } from './font.mjs';

// 单个发布文件的体积上限：封面按 800×600 JPEG 导出即可满足。
const maxAssetBytes = 150 * 1024;

assert.ok(games.length > 0, 'Add at least one game.');
assert.equal(new Set(games.map((game) => game.id)).size, games.length, 'Game ids must be unique.');
assert.equal(new Set(games.map((game) => game.url)).size, games.length, 'Each URL should appear only once.');
const tagDirectory = await readFile(new URL('../ANALYTICS.md', import.meta.url), 'utf8');
assert.ok(categories.length > 0, 'Add at least one game category.');
const categoryIds = new Set(categories.map((category) => category.id));
assert.equal(categoryIds.size, categories.length, 'Category ids must be unique.');
for (const category of categories) {
  assert.match(category.id, /^[a-z][a-z0-9-]*$/, 'Category ids must work as anchor names.');
  for (const key of ['title', 'description']) {
    assert.ok(typeof category[key] === 'string' && category[key].trim(), `${category.id}: missing ${key}`);
  }
}
for (const game of games) {
  for (const key of ['id', 'title', 'description', 'image', 'url']) {
    assert.ok(typeof game[key] === 'string' && game[key].trim(), `${game.id}: missing ${key}`);
  }
  if (game.released !== undefined) {
    const date = new Date(game.released + 'T00:00:00Z');
    assert.ok(Number.isFinite(+date) && date.toISOString().slice(0, 10) === game.released, game.id + ': invalid release date');
  }
  assert.ok(categoryIds.has(game.category), `${game.id}: unknown category`);
  assert.ok(/^https:\/\//i.test(game.url) && URL.canParse(game.url), `${game.id}: expected an absolute HTTPS game URL`);
  assert.match(game.image, /^assets\/[a-z0-9-]+\.(jpg|webp)$/, `${game.id}: covers are assets/<name>.jpg or .webp without a version query`);
  const row = '| ' + game.title + ' | `' + game.id + '` | `' + new URL(game.url).pathname + '` |';
  assert.ok(tagDirectory.includes(row), game.id + ': update the tag directory in ANALYTICS.md');
  const cover = await readFile(new URL(`../${game.image}`, import.meta.url));
  const headerOK = game.image.endsWith('.jpg')
    ? cover[0] === 0xff && cover[1] === 0xd8 && cover[2] === 0xff
    : cover.toString('ascii', 0, 4) === 'RIFF' && cover.toString('ascii', 8, 12) === 'WEBP';
  assert.ok(headerOK, game.id + ': invalid cover header');
}
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../style.css', import.meta.url), 'utf8');
const darkStart = css.indexOf('@media (prefers-color-scheme: dark)');
assert.ok(darkStart !== -1, 'style.css: missing dark color-scheme block');
const darkCss = css.slice(darkStart);
for (const id of ['all', ...categories.filter((category) => games.some((game) => game.category === category.id)).map((category) => category.id)]) {
  assert.ok(html.includes(`<symbol id="icon-${id}"`), `${id}: add a paper-cut icon <symbol id="icon-${id}"> to index.html`);
  assert.ok(css.includes(`[data-category="${id}"] { --tone:`), `${id}: add light [data-category="${id}"] tones to style.css`);
  assert.ok(darkCss.includes(`[data-category="${id}"] { --tone-soft:`), `${id}: add dark [data-category="${id}"] tones to style.css`);
}
const covered = woff2Codepoints(await readFile(new URL(`../${roundedFontFile}`, import.meta.url)));
const missing = [...(await roundedFontText())].filter((char) => !covered.has(char.codePointAt(0)));
assert.equal(missing.join(''), '', `${roundedFontFile} is missing these characters; regenerate the subset as described in README.`);
const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest.webmanifest: missing icons');
const manifestIcons = manifest.icons.map((icon) => icon.src);
const requiredStaticAssets = [
  'assets/welcome.webp',
  'assets/favicon.svg',
  'assets/apple-touch-icon.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  roundedFontFile,
  'assets/resource-han-rounded-OFL.txt',
];
for (const file of [...requiredStaticAssets, ...manifestIcons, 'manifest.webmanifest', 'style.css', 'app.js', 'library.js', 'analytics.js']) {
  await access(new URL(`../${file}`, import.meta.url));
}
const expectedAssets = new Set([...requiredStaticAssets, ...manifestIcons, ...games.map((game) => game.image)].map((file) => file.replace(/^assets\//, '')));
for (const entry of await readdir(new URL('../assets/', import.meta.url), { withFileTypes: true })) {
  assert.ok(entry.isFile(), `assets/${entry.name}: unexpected subdirectory in assets/`);
  assert.ok(expectedAssets.has(entry.name), `assets/${entry.name}: unused file in assets/; remove it or reference it in games.js.`);
  const { size } = await stat(new URL(`../assets/${entry.name}`, import.meta.url));
  assert.ok(size <= maxAssetBytes, `assets/${entry.name}: ${Math.round(size / 1024)}KB exceeds ${maxAssetBytes / 1024}KB; export covers as 800×600 JPEG.`);
}
console.log(`Checked ${games.length} games in ${categories.length} categories: unique ids, HTTPS URLs, covers within ${maxAssetBytes / 1024}KB, category icons and tones, ${covered.size} rounded-font characters.`);
