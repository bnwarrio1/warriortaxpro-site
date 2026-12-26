// The homepage's state card says what is true today (Bassam, 2026-12-26: 14 states and more coming soon): the nine with no
// state income tax and Illinois, whose e-file is approved, are ready; four are in state approval now. "Approved" is said
// of Illinois alone. It claims no 50 states. Run: node --test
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

test('the state card says 14 states ready or in approval, and which', () => {
  assert.match(card, /<h3>14 states ready or in approval<\/h3>/);
  assert.ok(text.includes('Illinois e-file is approved, and all 9 states with no state income tax are ready.'));
  assert.ok(text.includes('Missouri, New York, New Jersey and Vermont are in approval now.'));
  assert.ok(text.includes('More states coming soon.'));
});

test('no line on the homepage claims all 50 states, or 14 approved states', () => {
  assert.doesNotMatch(html, /50 states|fifty states|every state a client|>50<|14 states approved|14 approved/i);
});

test('the descriptions and the stats say the same', () => {
  const said = 'Professional tax software for EROs. Federal returns for clients in every state; 14 states ready or in approval, more coming soon. Unlimited returns, automated due diligence.';
  assert.ok(html.includes(`<meta name="description" content="${said}" />`));
  assert.ok(html.includes(`<meta property="og:description" content="${said}" />`));
  assert.ok(html.includes('Ready or in approval, with more coming soon.'));
});
