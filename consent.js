/* Optional first-party audience analytics. No tracker request before consent. */
(() => {
  'use strict';
  if (window.top !== window.self || window.KarriaroShowcase || window.profileLanguageRedirect)
    return;
  const en = document.documentElement.lang.startsWith('en');
  const legalPage = document.body.classList.contains('legal-page');
  const key = 'karriaro-statistics-consent-v1',
    days = 180,
    version = 1;
  const copy = en
    ? {
        title: 'Allow optional visitor analytics?',
        text: 'Regardless of your choice, my server at karriaro.de counts page views per day without visitor IDs. With your permission, Loupe also uses a local session ID and your IP address to assess interest based on pages viewed, clicks and time spent. It estimates your location and identifies the device type. A business network check requires separate consent. You can withdraw consent in Privacy settings.',
        allow: 'Allow statistics',
        deny: 'Decline',
        settings: 'Privacy settings',
        privacy: 'Privacy information',
        close: 'Close',
        saved: 'Your choice has been saved.',
        statusOn: 'Optional visitor analytics are on.',
        statusOff: 'Optional visitor analytics are off.',
      }
    : {
        title: 'Optionale Besuchsstatistik erlauben?',
        text: 'Unabhängig von Ihrer Wahl zählt mein Server auf karriaro.de Seitenaufrufe pro Tag ohne Besucherkennung. Mit Ihrer Erlaubnis wertet Loupe über eine lokale Sitzungskennung und Ihre IP-Adresse das Interesse an Inhalten anhand von Besuchswegen, Klicks und Dauer aus. Loupe ermittelt den Gerätetyp und schätzt Ihren Standort. Ein Firmennetzabgleich erfordert eine eigene Zustimmung. Widerruf in den Datenschutzeinstellungen.',
        allow: 'Statistik erlauben',
        deny: 'Ablehnen',
        settings: 'Datenschutzeinstellungen',
        privacy: 'Datenschutzinformationen',
        close: 'Schließen',
        saved: 'Ihre Auswahl wurde gespeichert.',
        statusOn: 'Die optionale Besuchsstatistik ist eingeschaltet.',
        statusOff: 'Die optionale Besuchsstatistik ist ausgeschaltet.',
      };
  const personal =
    location.hostname.includes('muammerkizilaslan') ||
    document.querySelector('meta[property="og:site_name"]')?.content === 'Muammer Kizilaslan';
  const allowedHosts = personal
    ? ['muammerkizilaslan.com', 'www.muammerkizilaslan.com']
    : ['karriaro-webdesign.de', 'www.karriaro-webdesign.de'];
  const slug = personal ? 'muammerkizilaslan' : 'karriaro-webdesign';
  let expires = 0,
    expiryTimer = null,
    volatile = false,
    choice = null,
    tag = null,
    loaded = false,
    restoreFocus = null;
  function readChoice() {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      const saved = JSON.parse(raw);
      if (
        saved?.version === version &&
        Number.isSafeInteger(saved.expires) &&
        saved.expires > Date.now() &&
        ['accepted', 'denied'].includes(saved.choice)
      )
        return saved;
    } catch {}
    try {
      localStorage.removeItem(key);
    } catch {}
    return null;
  }
  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    // Browser timers have a signed 32-bit upper limit. Recheck long choices in stages.
    if (choice) expiryTimer = setTimeout(syncChoice, Math.min(2147483647, expires - Date.now()));
  }
  function clearIdentifiers() {
    try {
      for (const k of ['lh_session_v2:' + slug, 'lh_sid', 'lighthouse_consent', 'cookie_consent'])
        localStorage.removeItem(k);
    } catch {}
  }
  function start() {
    if (choice !== 'accepted' || !allowedHosts.includes(location.hostname)) return;
    if (tag) tag.dataset.consent = 'full';
    if (loaded && window.lighthouse) {
      window.lighthouse.consent('full');
      return;
    }
    if (tag) return;
    tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://lighthouse.karriaro.de/t.js';
    Object.assign(tag.dataset, {
      site: slug,
      consent: 'full',
      siteConsent: 'minimal',
      replay: 'off',
      heatmap: 'off',
    });
    tag.onload = () => {
      loaded = true;
      syncChoice();
    };
    tag.onerror = () => {
      tag.remove();
      tag = null;
      loaded = false;
    };
    document.head.appendChild(tag);
  }
  function stop() {
    if (tag) tag.dataset.consent = 'denied';
    window.lighthouse?.consent('denied');
    clearIdentifiers();
  }
  const box = document.createElement('section');
  box.className = 'privacy-choice';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-labelledby', 'privacy-choice-title');
  box.hidden = true;
  const heading = document.createElement('h2');
  heading.id = 'privacy-choice-title';
  heading.textContent = copy.title;
  const paragraph = document.createElement('p');
  paragraph.textContent = copy.text;
  const status = document.createElement('p');
  status.className = 'privacy-choice-status';
  status.setAttribute('aria-live', 'polite');
  const actions = document.createElement('div');
  actions.className = 'privacy-choice-actions';
  const deny = document.createElement('button');
  deny.type = 'button';
  deny.textContent = copy.deny;
  const allow = document.createElement('button');
  allow.type = 'button';
  allow.textContent = copy.allow;
  const privacy = document.createElement('a');
  privacy.href = (en ? '/en' : '') + '/datenschutz.html#aufrufe';
  privacy.textContent = copy.privacy;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'privacy-choice-close';
  close.textContent = copy.close;
  close.hidden = !choice && !legalPage;
  actions.append(deny, allow);
  box.append(heading, paragraph, status, actions, privacy, close);
  document.body.append(box);
  function dismiss() {
    box.hidden = true;
    restoreFocus?.focus();
    restoreFocus = null;
  }
  function choose(value) {
    const old = choice;
    choice = value;
    expires = Date.now() + days * 86400000;
    try {
      localStorage.setItem(key, JSON.stringify({ version, choice, expires }));
      volatile = false;
    } catch {
      volatile = true;
      try {
        localStorage.removeItem(key);
      } catch {}
    }
    scheduleExpiry();
    if (value === 'accepted' && old !== 'accepted') start();
    else if (value === 'denied') stop();
    dismiss();
  }
  deny.addEventListener('click', () => choose('denied'));
  allow.addEventListener('click', () => choose('accepted'));
  close.addEventListener('click', dismiss);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'privacy-settings';
  settings.textContent = copy.settings;
  settings.addEventListener('click', () => {
    restoreFocus = settings;
    close.hidden = !choice && !legalPage;
    status.textContent = choice === 'accepted' ? copy.statusOn : copy.statusOff;
    box.hidden = false;
    heading.tabIndex = -1;
    heading.focus();
  });
  (
    document.querySelector('.pg-footer-bottom nav,footer nav,footer>div:last-child,footer') ||
    document.body
  ).append(settings);
  box.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (choice || legalPage)) {
      event.preventDefault();
      dismiss();
    }
  });
  function syncChoice() {
    const old = choice;
    if (!volatile) {
      const saved = readChoice();
      choice = saved?.choice ?? null;
      expires = saved?.expires ?? 0;
    } else if (expires <= Date.now()) {
      choice = null;
    }
    scheduleExpiry();
    if (choice !== 'accepted') stop();
    else if (old !== 'accepted') start();
    if (choice !== old && choice) dismiss();
    if (!choice) {
      close.hidden = !legalPage;
      status.textContent = '';
      if (ready && !legalPage) box.hidden = false;
    }
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    volatile = false;
    syncChoice();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncChoice();
  });
  let ready = !document.querySelector('#signature-intro');
  if (!ready) {
    window.addEventListener(
      'signatureintro:end',
      () => {
        ready = true;
        if (!choice) box.hidden = false;
      },
      { once: true },
    );
  }
  syncChoice();
})();
