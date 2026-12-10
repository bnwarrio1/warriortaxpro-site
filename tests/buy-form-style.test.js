const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
test('both EFIN check fields use the dark theme and a visible keyboard focus ring', () => {
  const form = html.match(/<form id="buy-form"[\s\S]*?<\/form>/)[0];
  for (const name of ['efin', 'email']) {
    assert.match(form, new RegExp('<label[^>]*>[^<]+<input name="' + name + '"[^>]*>\\s*</label>'));
  }
  assert.match(html, /#buy-form label input\s*\{[^}]*background:\s*var\(--bg-3\)/);
  assert.match(html, /#buy-form :focus-visible\s*\{[^}]*outline:\s*2px solid var\(--sky\)/);
});
