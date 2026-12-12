import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { games } from '../games.js';
import { addFallback } from './fallback.mjs';

const source = new URL('../', import.meta.url);
const destination = new URL('../dist/', import.meta.url);

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const file of ['index.html', 'style.css', 'app.js', 'games.js', 'library.js', 'analytics.js', 'manifest.webmanifest', 'assets', '.nojekyll']) {
  await cp(new URL(file, source), new URL(file, destination), { recursive: true });
}

// 被引用的文件先算内容哈希，再把引用它的文件里的 "path" / './path' 改成 path?v=hash。
const versions = new Map();
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
async function rewrite(file, transform = (text) => text) {
  let text = transform(await readFile(new URL(file, destination), 'utf8'));
  for (const [path, version] of versions) {
    text = text.replace(new RegExp(`(["'])(\\./)?${escapeRegExp(path)}\\1`, 'g'), `$1$2${path}?v=${version}$1`);
  }
  await writeFile(new URL(file, destination), text);
}
async function stamp(file) {
  const content = await readFile(new URL(file, destination));
  versions.set(file, createHash('sha256').update(content).digest('hex').slice(0, 10));
}

for (const entry of await readdir(new URL('assets/', destination), { withFileTypes: true })) {
  if (entry.isFile()) await stamp(`assets/${entry.name}`);
}
await rewrite('manifest.webmanifest');
await stamp('manifest.webmanifest');
await stamp('analytics.js');
await stamp('library.js');
await rewrite('games.js');
await stamp('games.js');
await rewrite('app.js');
await stamp('app.js');
await rewrite('style.css');
await stamp('style.css');
await rewrite('index.html', addFallback);
console.log(`Built dist/: ${games.length} games, ${versions.size} content-versioned files, generated fallback links.`);
