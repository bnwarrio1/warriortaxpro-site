const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('a partial upload names the failed file and retries only that file', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'upload.html'), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, { querySelector: selector => element(id + selector), focus() {} });
    }
    return elements.get(id);
  }

  const uploads = [];
  const context = vm.createContext({
    document: { getElementById: element, addEventListener() {} },
    FormData,
    fetch: async (url, { body }) => {
      if (url.includes('/client-info/')) return { ok: true };
      const filename = body.get('file').name;
      uploads.push(filename);
      return { ok: uploads.length !== 2 };
    }
  });
  vm.runInContext(script.slice(0, script.lastIndexOf('// START')), context);
  context.collectClientInfo = () => ({ dependents: [], childcare: { children: [] }, personal: {}, bank: {}, notes: '' });
  context.showScreen = id => { context.activeScreen = id; };
  context.files = ['first.pdf', 'second.pdf'].map(name => ({
    id: name, name, type: 'w2', status: 'ready', file: new File(['example'], name)
  }));
  vm.runInContext('fileStore.w2.push(...files)', context);

  await context.submitAll();
  assert.match(element('infoError').textContent, /second\.pdf/);
  assert.equal(element('submitBtn').disabled, false);
  assert.equal(context.activeScreen, undefined);

  await context.submitAll();
  assert.deepEqual(uploads, ['first.pdf', 'second.pdf', 'second.pdf']);
  assert.equal(context.activeScreen, 'successScreen');
  assert.match(element('successCount').textContent, /2 documents uploaded/);
});
