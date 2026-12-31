const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const root = resolve(__dirname, '..');
const base = 'https://muammerkizilaslan.com';
const text = (path) => readFileSync(resolve(root, path), 'utf8');
const sitemap = text('sitemap.xml');
const paths = [
  ['de', '/', '/profil/'],
  ['en', '/en/', '/en/profile/'],
];

for (const [lang, start, profile] of paths) {
  for (const path of [start, profile]) {
    const body = text(path.slice(1) + 'index.html');
    assert(body.includes('<html lang="' + lang + '"'));
    const ld = JSON.parse(
      body.match(/<script\s+type="application\/ld\+json"\s*>([\s\S]+?)<\/script/)[1],
    );
    assert.equal(ld['@type'], 'ProfilePage');
    assert.equal(ld.inLanguage, lang);
    assert.equal(ld.url, base + path);
    assert(body.includes('rel="canonical" href="' + ld.url + '"'));
    assert(sitemap.includes('<loc>' + ld.url + '</loc>'));
    const person = ld.mainEntity;
    assert.equal(person['@type'], 'Person');
    assert.equal(person['@id'], base + '/#person');
    assert.equal(person.name, 'Muammer Kızılaslan');
    assert.equal(person.alternateName, 'Muammer Kizilaslan');
    assert.equal(person.worksFor.name, 'Hansgrohe SE');
    assert.equal(ld.mentions.find((org) => org.name === 'Karriaro').founder['@id'], person['@id']);
    const visible = body
      .split('<body>')[1]
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ');
    for (const name of [person.name, person.alternateName])
      assert(visible.includes(name), path + ' should include ' + name);
    for (const [language, home, short] of paths) {
      const variant = path === start ? home : short;
      assert(new RegExp('hreflang="' + language + '"\\s+href="' + base + variant + '"').test(body));
    }
    if (path === start) {
      assert(body.includes('class="profile-link" href="' + profile + '"'));
    } else {
      for (const [, url] of body.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
        const target = new URL(url, base);
        assert(existsSync(resolve(root, target.pathname.slice(1))), path + ' missing ' + url);
      }
      for (const id of ['hansgrohe', 'karriaro', 'borusan'])
        assert(body.includes('id="' + id + '"'));
    }
  }
}
console.log(
  'PASS: profile identity, visible name variants, metadata, chapter links and local assets',
);
