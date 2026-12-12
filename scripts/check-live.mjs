import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { games } from '../games.js';

const websiteId = 'b72a1b50-0b5a-4d61-a9f5-d3878d826048';

// 只读公开 HTML，不执行页面脚本，也不向 Umami 发送测试数据。
// 各站点使用静态标签、tracker.dataset 赋值或 Object.assign 三种写法。
function checkTracker(html, id) {
  const scripts = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) ?? [];
  const trackers = scripts.filter((s) => s.includes('https://cloud.umami.is/script.js'));
  assert.equal(trackers.length, 1, 'Expected one Umami tracker in the published HTML');
  const script = trackers[0];
  const site = script.match(/(?:data-website-id\s*=|\.dataset\.websiteId\s*=|\bwebsiteId\s*:)\s*["']([^"']+)["']/)?.[1];
  const tag = script.match(/(?:data-tag\s*=|\.dataset\.tag\s*=|\btag\s*:)\s*["']([^"']+)["']/)?.[1];
  assert.equal(site, websiteId, 'Wrong or missing Umami website ID');
  assert.equal(tag, id, 'Umami tag must match the catalog ID');
}

async function readPage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  assert.ok(response.headers.get('content-type')?.includes('text/html'), 'Expected an HTML page');
  return response.text();
}

const pending = [...games];
async function audit() {
  while (pending.length) {
    const { id, url } = pending.shift();
    try {
      const html = await readPage(url).catch(async () => {
        await delay(1200);
        return readPage(url);
      });
      checkTracker(html, id);
      console.log('OK', id);
    } catch (error) {
      console.error(id, url, error.message);
      process.exitCode = 1;
    }
  }
}

await Promise.all([audit(), audit(), audit()]);
