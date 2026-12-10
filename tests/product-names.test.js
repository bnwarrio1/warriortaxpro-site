const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const products = { desktop: 'Warrior Tax Pro Elite', browser: 'Warrior Tax Pro Online', diy: 'Warrior Tax Online' };
for (const file of ['index.html', 'download.html', 'security.html', 'privacy-policy.html', 'terms.html']) {
  test(file + ' identifies the products by audience and platform', () => {
    const html = readFileSync(join(__dirname, '..', file), 'utf8');
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    for (const product of [products.desktop, products.browser]) assert.ok(text.includes(product), product);
    assert.doesNotMatch(text, /Warrior Tax Pro Elite Online|desktop-first|8867\s*(?:&nbsp;| )checked/i);
    if (file === 'index.html') {
      assert.match(text, /Form\s+8867/);
      assert.match(html, /class="pname">Warrior Tax Pro Online<\/span>/);
    } else if (file === 'download.html') {
      assert.match(html, /href="https:\/\/warriortaxproonline\.com\/pro\/login"/);
    } else {
      assert.ok(text.includes(products.diy));
      assert.doesNotMatch(text, /Warrior Tax Pro Online\s*[,—(]?\s*(?:our self-prepared|provides a self-prepared|are self-prepared)/);
      assert.match(text, /Warrior Tax Online\s*[,—(]?\s*(?:our self-prepared|,? at|provides a self-prepared)/);
    }
  });
}
