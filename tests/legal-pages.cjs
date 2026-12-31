const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = (file) => fs.readFileSync(require.resolve('../' + file), 'utf8');
const scripts = new Set();

for (const prefix of ['', 'en/']) {
  const home = read(prefix + 'index.html');
  const notice = read(prefix + 'impressum.html');
  const policy = read(prefix + 'datenschutz.html');
  const menu = home.split('id="menu"')[1].split('<dialog')[0];
  const footer = home.split('<footer')[1].split('</footer')[0];
  for (const page of [home, notice, policy]) {
    const matches = [...page.matchAll(/src="\/consent\.js\?v=([a-f0-9]{12})"/g)];
    assert.equal(matches.length, 1);
    scripts.add(matches[0][1]);
    assert.ok(!/(?:tel:|sms:|wa\.me\/|["']telephone["']\s*:)/i.test(page));
  }
  for (const [page, target] of [
    [notice, 'datenschutz'],
    [policy, 'impressum'],
    [menu, 'impressum'],
    [menu, 'datenschutz'],
    [footer, 'impressum'],
    [footer, 'datenschutz'],
  ]) {
    const links = [...page.matchAll(/<a\s+href="([^"]+)"/g)].map(
      ([, link]) => new URL(link, 'https://example.test/' + prefix).href,
    );
    assert.ok(links.includes('https://example.test/' + prefix + target + '.html'));
  }
  for (const [, target] of policy.matchAll(/href="#([^"]+)"/g))
    assert.ok(policy.includes('id="' + target + '"'));
  assert.ok(policy.includes('id="aufrufe"'));
  assert.ok(policy.includes('id="statistik"'));
  assert.equal((notice.match(/Spitalstr\. 7/g) ?? []).length, 2);
  assert.ok(policy.includes('Spitalstr. 7'));
}
assert.equal(scripts.size, 1);
assert.ok(
  scripts.has(
    require('node:crypto')
      .createHash('sha256')
      .update(read('consent.js'))
      .digest('hex')
      .slice(0, 12),
  ),
);
assert.ok(!/^(?:item\d+\.)?tel[:;]|tel:/im.test(read('muammer-kizilaslan.vcf')));
console.log('PASS: legal links in both languages, consistent settings script and contact channels');
