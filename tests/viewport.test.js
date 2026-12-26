const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const root = path.resolve(__dirname, '..');
const widths = [320, 375, 481, 768, 1024, 1440];
const live = process.env.PRO_SITE_LIVE === '1';
const origin = live ? 'https://warriortaxpro.com' : 'https://pro.test';

test('public pages fit the viewport', async t => {
  const files = fs.readdirSync(root).filter(name => name.endsWith('.html'));
  assert.ok(files.length >= 10, 'expected all ten public pages');
  const browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {});
  t.after(() => browser.close());
  const page = await browser.newPage();

  // Serve the checkout in memory. Keep the enrollment fallback visible instead
  // of measuring the Academy site that its immediate refresh would load.
  await page.route(origin + '/**', async route => {
    const name = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (name === 'enroll.html') {
      const response = live && await route.fetch();
      const html = live ? await response.text() : fs.readFileSync(path.join(root, name), 'utf8');
      return route.fulfill({
        status: live ? response.status() : 200,
        contentType: 'text/html; charset=utf-8',
        body: html.replace(/<meta http-equiv="refresh"[^>]*>/i, '')
      });
    }
    if (live) return route.continue();
    if (!/^(images\/)?[\w.-]+\.(html|css|js|png|webp|ico)$/.test(name)) return route.abort();
    return route.fulfill({ path: path.join(root, name) });
  });

  for (const file of files) {
    await t.test(file, async () => {
      const url = origin + '/' + (file === 'index.html' ? '' : file);
      const response = await page.goto(url);
      assert.equal(response.status(), 200);
      const failures = [];
      for (const width of widths) {
        await page.setViewportSize({ width, height: 850 });
        const measured = await page.evaluate(async () => {
          // Let the new breakpoint select fonts before measuring their text.
          await new Promise(resolve => requestAnimationFrame(resolve));
          await document.fonts.ready;
          return Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
        });
        assert.equal(page.url(), url, 'unexpected navigation');
        if (measured > width) failures.push(width + 'px viewport, ' + measured + 'px page');
      }
      assert.equal(failures.length, 0, file + ' overflow at ' + failures.join(' and '));
    });
  }
});
