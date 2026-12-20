const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (file) => fs.readFileSync(require.resolve('../' + file), 'utf8');

const pages = [
  'index.html',
  'en/index.html',
  'datenschutz.html',
  'en/datenschutz.html',
  'impressum.html',
  'en/impressum.html',
];

// The counter receives no browser storage, user agent, document or URL in this context.
function count(file, { embedded = false, english = false, preview = false } = {}) {
  const calls = [];
  const window = new EventTarget();
  window.origin = preview ? 'https://example.test' : 'https://muammerkizilaslan.com';
  window.self = window;
  window.parent = window.top = embedded ? {} : window;
  if (english) {
    vm.runInNewContext(read('language-init.js'), {
      window,
      URLSearchParams,
      location: { pathname: '/', search: '', hash: '', replace: () => {} },
      navigator: { languages: ['en-GB'] },
    });
    assert.equal(window.profileLanguageRedirect, true);
  }
  const html = read(file);
  const counters = [...html.matchAll(/<script>([\s\S]*?)<\/script\s*>/g)].filter(([text]) =>
    text.includes('/seitensumme/'),
  );
  assert.equal(counters.length, 1, file);
  vm.runInNewContext(counters[0][1], {
    window,
    fetch(...args) {
      calls.push(JSON.parse(JSON.stringify(args)));
      return Promise.reject(new Error('request blocked'));
    },
  });
  assert.equal(calls.length, 0);
  window.dispatchEvent(new Event('pageshow'));
  window.dispatchEvent(new Event('pageshow')); // back-forward cache
  return calls;
}

for (const [index, file] of pages.entries()) {
  assert.deepEqual(count(file), [
    [
      'https://karriaro.de/seitensumme/p0' + (index + 1),
      {
        method: 'POST',
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
        keepalive: true,
        mode: 'cors',
      },
    ],
  ]);
  assert.deepEqual(count(file, { embedded: true }), []);
  assert.deepEqual(count(file, { preview: true }), []);
}
assert.deepEqual(count('index.html', { english: true }), []);
console.log('PASS: one fixed empty POST per public page, no preview or redirect duplicates');
