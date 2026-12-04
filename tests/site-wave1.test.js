// UX audit wave 1, the site's items (lane 6's audit; Bassam approved; the architect 2026-12-04 21:16-22:16): the pricing
// line that still said pre-order (A29), the hero that said desktop-first, the EFIN form's unstyled boxes (B37), and one
// naming table on every page (C22). Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const page = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const index = page('index.html');

// C22: the naming table (the architect 22:08, Bassam 22:14). One name and one address per product.
const PRODUCTS = {
  desktop: { name: 'Warrior Tax Pro Elite', is: 'desktop, for EROs' },
  browser: { name: 'Warrior Tax Pro Online', is: 'browser, for EROs', domain: 'warriortaxproonline.com' },
  consumer: { name: 'Warrior Tax Online', is: 'do-it-yourself', domain: 'warriortaxonline.com' },
};

test('A29: the pricing card says it is available now and when e-file opens, not a past pre-order date', () => {
  assert.ok(!index.includes('Pre-order: access opens Nov 22, 2026'));
  assert.ok(index.includes('Available now. E-file opens when the IRS opens the 2027 filing season.'));
});

test('the hero says both ways an ERO works, and claims nothing about shared accounts or returns', () => {
  const lede = index.match(/<p class="lede">([^<]*)<\/p>/)[1];
  assert.ok(!/desktop-first/i.test(lede));
  assert.ok(lede.includes('on your desktop or in your browser'));
  assert.doesNotMatch(lede, /one account|same returns|same e-file|sync/i);
});

test('B37: the EFIN and email boxes are dark fields with a cyan focus ring, not browser-white', () => {
  assert.match(index, /\.buy input\{[^}]*background:var\(--bg-2\)[^}]*\}/);
  assert.match(index, /\.buy input:focus\{[^}]*border-color:var\(--teal\)[^}]*\}/);
  assert.match(index, /@media \(max-width:600px\)\{[^\n]*\.buy input\{[^}]*width:100%/);
});

test('C22: the home and download pages name the browser product and its address as the table says', () => {
  assert.ok(!index.includes('Warrior Tax Pro Elite Online'));
  assert.ok(index.includes(`<span class="pname">${PRODUCTS.browser.name}</span>`));
  const download = page('download.html');
  assert.ok(download.includes(`<strong>${PRODUCTS.browser.name}</strong> ($799) is a web account at ${PRODUCTS.browser.domain}.`));
});

test('C22: security, privacy and terms name the do-it-yourself service as the table says, at its address', () => {
  for (const f of ['security.html', 'privacy-policy.html', 'terms.html']) {
    const text = page(f);
    assert.ok(!text.includes('app.warriortaxpro.com'), f);
    assert.ok(text.includes(`<strong>${PRODUCTS.consumer.name}</strong>`), f);
    assert.ok(text.includes(`href="https://${PRODUCTS.consumer.domain}">${PRODUCTS.consumer.domain}</a>`), f);
    assert.doesNotMatch(text, /Warrior Tax Pro Online[^.]*self-prepared|self-prepared[^.]*Warrior Tax Pro Online/, f);
  }
});
