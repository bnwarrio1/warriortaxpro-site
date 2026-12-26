// The homepage says 14 states, more coming soon (Bassam, 2026-12-26), and that the office hears which states are open when
// it buys. It does not say "approved" of the 14, and claims no 50 states. Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const card = (() => {
  const start = html.indexOf('<span class="cix">State &amp; local</span>');
  assert.ok(start > 0, 'the coverage section keeps its State & local card');
  return html.slice(start, html.indexOf('</div>', start));
})();
const text = card.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('the state card says 14 states and more coming soon', () => {
  assert.match(card, /<h3>14 states, more coming soon<\/h3>/);
  assert.ok(text.includes('We go over exactly which states are open for your office when you buy.'));
});

test('no line on the homepage claims all 50 states, or 14 approved states', () => {
  assert.doesNotMatch(html, /50 states|fifty states|every state a client|>50<|14 states approved|14 approved/i);
});

test('the descriptions and the stats say the same', () => {
  const said = 'Professional tax software for EROs. Federal returns for clients in every state; 14 states, more coming soon. Unlimited returns, automated due diligence.';
  assert.ok(html.includes(`<meta name="description" content="${said}" />`));
  assert.ok(html.includes(`<meta property="og:description" content="${said}" />`));
  assert.ok(html.includes('With more coming soon.'));
});
