// The homepage's state card says what is true today (the architect, 2026-12-04 16:16, from Bassam): 14 states and
// counting - the nine with no state income tax ready today, five in state approval now, more coming soon. It no longer
// claims all 50 states. Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const card = (() => {
  const start = html.indexOf('<span class="cix">05 / State &amp; local</span>');
  assert.ok(start > 0, 'the coverage section keeps its State & local card');
  return html.slice(start, html.indexOf('</div>', start));
})();
const text = card.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('the state card states the 14 states as ruled', () => {
  assert.match(card, /<h3>State returns: 14 states and counting<\/h3>/);
  assert.ok(text.includes('Ready today: all 9 states with no state income tax.'));
  assert.ok(text.includes('Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming'));
  assert.ok(text.includes('In state approval now: Illinois, New York, Missouri, Arizona and Nebraska.'));
  assert.ok(text.includes('More states coming soon.'));
});

test('the state card no longer claims all 50 states', () => {
  assert.doesNotMatch(text, /50 states|fifty states|every state/i);
});

// The rest of the homepage says the same (the architect, 2026-12-04 17:03): no line anywhere still claims all 50 states.
test('no line on the homepage claims all 50 states', () => {
  assert.doesNotMatch(html, /50 states|fifty states|every state a client/i);
});

test('the descriptions, the stats and the filing feature say 14 states and counting', () => {
  const said = 'Professional tax software for EROs. Federal returns for clients in every state; state e-file in 14 states and counting. Unlimited returns, automated due diligence.';
  assert.ok(html.includes(`<meta name="description" content="${said}" />`));
  assert.ok(html.includes(`<meta property="og:description" content="${said}" />`));
  assert.ok(html.includes('built for the clients you actually see'));
  assert.ok(html.includes('plus state returns in 14 states and counting.</div>'));
  assert.ok(html.includes('Federal e-file nationwide, with state e-file in 14 states and counting, and more states as each approves.'));
});
