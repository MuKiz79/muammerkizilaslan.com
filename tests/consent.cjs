const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../consent.js'), 'utf8');
const key = 'karriaro-statistics-consent-v1';
const session = 'lh_session_v2:muammerkizilaslan';
const now = Date.now();
const choice = (expires, state = 'accepted') =>
  JSON.stringify({ version: 1, choice: state, expires });

function setup(saved, blocked = false, legalPage = false) {
  const values = new Map([[session, 'stale']]);
  if (saved) values.set(key, saved);
  const elements = [];
  const scripts = [];
  const consent = [];
  let tick = now;
  let timer;
  const window = new EventTarget();
  window.self = window.top = window;
  vm.runInNewContext(source, {
    window,
    location: { hostname: 'muammerkizilaslan.com' },
    Date: { now: () => tick },
    clearTimeout: () => {
      timer = null;
    },
    setTimeout: (callback, delay) => {
      assert.ok(delay > 0 && delay < 2 ** 31);
      timer = callback;
    },
    document: {
      documentElement: { lang: 'de' },
      querySelector: () => null,
      createElement: () => {
        const node = Object.assign(new EventTarget(), {
          append() {},
          setAttribute() {},
          focus() {},
          dataset: {},
        });
        elements.push(node);
        return node;
      },
      head: { appendChild: (element) => scripts.push(element) },
      body: { append() {}, classList: { contains: () => legalPage } },
    },
    localStorage: {
      getItem: (k) => values.get(k) ?? null,
      removeItem: (k) => values.delete(k),
      setItem(k, value) {
        if (blocked) throw new Error('Storage disabled');
        values.set(k, value);
      },
    },
  });
  return {
    values,
    panel: elements.find((e) => e.className === 'privacy-choice'),
    scripts,
    consent,
    click: (label) =>
      elements.find((e) => e.textContent === label).dispatchEvent(new Event('click')),
    fire: (type, options) => window.dispatchEvent(Object.assign(new Event(type), options)),
    expire() {
      tick += 181 * 86400000;
      timer();
    },
    load() {
      window.lighthouse = { consent: (state) => consent.push(state) };
      scripts[0].onload();
    },
  };
}

for (const saved of [null, choice(now - 1), '{', choice(now + 100, 'denied')]) {
  const site = setup(saved);
  assert.equal(site.scripts.length, 0);
  assert.equal(site.values.has(session), false);
  if (saved !== choice(now + 100, 'denied')) assert.equal(site.values.has(key), false);
}

const legal = setup(null, false, true);
assert.equal(legal.panel.hidden, true);
legal.click('Datenschutzeinstellungen');
assert.equal(legal.panel.hidden, false);
legal.click('Schließen');
assert.equal(legal.panel.hidden, true);
assert.equal(legal.scripts.length, 0);

const site = setup();
site.click('Statistik erlauben');
assert.equal(site.scripts.length, 1);
assert.equal(JSON.parse(site.values.get(key)).expires, now + 180 * 86400000);
site.values.set(session, 'visit');
site.click('Ablehnen');
assert.equal(site.scripts[0].dataset.consent, 'denied');
assert.equal(site.values.has(session), false);
site.load();
assert.equal(site.consent.at(-1), 'denied');
site.click('Statistik erlauben');
assert.equal(site.consent.at(-1), 'full');
assert.equal(site.scripts.length, 1);
site.values.set(session, 'visit');
site.expire();
assert.equal(site.consent.at(-1), 'denied');
assert.equal(site.values.has(key), false);
assert.equal(site.values.has(session), false);

for (const event of ['pageshow', 'storage']) {
  const restored = setup(choice(now + 60_000));
  restored.load();
  restored.values.delete(key);
  restored.fire(event, { persisted: true, key: null });
  assert.equal(restored.consent.at(-1), 'denied');
  assert.equal(restored.values.has(session), false);
}

const once = setup(null, true);
once.click('Statistik erlauben');
once.load();
assert.equal(once.values.has(key), false);
once.click('Ablehnen');
assert.equal(once.consent.at(-1), 'denied');
console.log('PASS: consent, revocation during load, expiry, blocked storage and tab changes');
