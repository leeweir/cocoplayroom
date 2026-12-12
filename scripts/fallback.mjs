import assert from 'node:assert/strict';
import { categories, games } from '../games.js';

// HTML 先提供可用的分类链接，模块加载成功后由交互卡片替换。
const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
const fallback = categories
  .map((category) => [category, games.filter((game) => game.category === category.id)])
  .filter(([, members]) => members.length)
  .map(([category, members]) => [
    `<section><h3>${escapeHtml(category.title)}</h3><ul>`,
    ...members.map((game) => `  <li><a href="${escapeHtml(game.url)}" rel="noopener">${escapeHtml(game.title)}</a></li>`),
    '</ul></section>',
  ].join('\n            '))
  .join('\n            ');

export function addFallback(html) {
  const marker = '<!-- build: fallback links -->';
  assert.ok(html.includes(marker), 'Missing fallback link marker in index.html');
  return html.replace(marker, () => fallback);
}
