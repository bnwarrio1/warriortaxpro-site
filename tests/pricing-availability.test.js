// The online plan's pricing card and checkout action should agree with the current season's hero.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

test('the available online plan offers checkout without a preorder date', () => {
  const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
  const card = html.slice(html.indexOf('class="pcard tier-starter'), html.indexOf('class="pcard tier-pro'));
  assert.match(card, /class="pcta" href="https:\/\/buy\.stripe\.com\/[^"]+">Choose Pro Online<\/a>/);
  assert.doesNotMatch(card, /pre-order|access opens/i);
});
