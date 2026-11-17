// The public site's source is public too: anyone can read it with View Source. SBTPG ruled (2026-11-17) that its
// documents stay out of public view, and the architect ruled (14:19) that our developer notes do not name SBTPG.
// The disclosures the page shows ("Financing provided by SBTPG", the privacy policy's partner sentence) are text,
// not comments, and stay as they are. Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const NAMES = /sbtpg|santa\s+barbara/i;

function comments(file, text) {
  const found = [];
  const add = (re, body) => { for (const m of body.matchAll(re)) found.push(m[0]); };
  if (file.endsWith('.html')) {
    add(/<!--[\s\S]*?-->/g, text);
    for (const b of text.matchAll(/<(style|script)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
      add(/\/\*[\s\S]*?\*\//g, b[2]);
      if (b[1].toLowerCase() === 'script') add(/(^|[^:'"])\/\/.*$/gm, b[2]);
    }
  } else {
    add(/\/\*[\s\S]*?\*\//g, text);
    add(/(^|[^:'"])\/\/.*$/gm, text);
  }
  return found;
}

test('no developer comment in the public pages or scripts names SBTPG', () => {
  const files = fs.readdirSync(root).filter(f => /\.(html|js)$/.test(f));
  assert.ok(files.includes('index.html'), 'the home page is checked');
  const naming = [];
  for (const f of files) {
    for (const c of comments(f, fs.readFileSync(path.join(root, f), 'utf8'))) {
      if (NAMES.test(c)) naming.push(`${f}: ${c.slice(0, 80).replace(/\s+/g, ' ')}`);
    }
  }
  assert.deepEqual(naming, []);
});

test('the pricing disclosure is still on the page, as page text', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<p class="sec-sub">No per-return meter on Pro plans\. Financing provided by SBTPG\. Subject to approval\.<\/p>/);
});
