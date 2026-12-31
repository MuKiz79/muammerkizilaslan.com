/* karriaro-datenschutz:start */
;(() => {
  'use strict';
  if (window.KarriaroDatenschutz) return;
  const make = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  };
  const button = (cls,text) => {
    const el = make('button',cls,text);
    el.type='button';
    return el;
  };
  const css = `
#kr-datenschutz {
  --k-ink:#1b1c19;--k-sub:#494d47;--k-line:#cccac3;--k-bg:#f5f4f0;--k-focus:#ac3706;
  display:block;position:relative;inset:auto;float:none;clear:both;isolation:isolate;
  width:min(100%,528px);max-width:100%;height:auto;min-width:0;grid-column:1/-1;
  box-sizing:border-box;margin:16px auto;padding:0;overflow:visible;
  font:400 15px/1.4 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;
  letter-spacing:normal;color:var(--k-ink);color-scheme:light;background:var(--k-bg);
  border-radius:3px;box-shadow:0 0 0 1px var(--k-line);text-align:left;text-transform:none;
  container-type:inline-size;scroll-margin:88px 0 12px;
}
#kr-datenschutz :where(button,label,details,summary,div,span,strong,p,a) {
  position:static;inset:auto;transform:none;display:block;box-sizing:border-box;
  width:auto;height:auto;max-width:none;min-width:0;white-space:normal;
  padding:0;margin:0;border:0;border-radius:0;box-shadow:none;background:none;
  text-indent:0;text-align:left;text-decoration:none;text-transform:none;
  font:inherit;letter-spacing:inherit;color:inherit;opacity:1;overflow-wrap:anywhere;
}
#kr-datenschutz [hidden] {display:none!important}
#kr-datenschutz :is(a,summary,button,input,label){cursor:pointer;touch-action:manipulation}
#kr-datenschutz button:before,#kr-datenschutz button:after,#kr-datenschutz a:before,#kr-datenschutz a:after{display:none}
#kr-datenschutz :is(a,summary,button,input):focus-visible{outline:2px solid var(--k-focus);outline-offset:2px}
#kr-datenschutz .kr-open {display:flex;align-items:center;width:100%;min-height:48px;gap:10px;padding:4px 16px;font-weight:600;line-height:1.28;letter-spacing:-.02em}
#kr-datenschutz .kr-state {margin-left:auto;color:var(--k-sub);font-size:14px;font-weight:400;flex:none}
#kr-datenschutz .kr-plus {display:grid;place-items:center;flex:none;width:16px;height:20px;margin-left:4px}
#kr-datenschutz .kr-plus:before,#kr-datenschutz .kr-plus:after {content:"";grid-area:1/1;width:15px;height:2px;background:#d9470b}
#kr-datenschutz .kr-plus:after {transform:rotate(90deg)}
#kr-datenschutz [aria-expanded=true] .kr-plus:after {display:none}
#kr-datenschutz .kr-body {padding:0 16px 14px;letter-spacing:-.01em}
#kr-datenschutz .kr-row {border-top:1px solid var(--k-line);display:flex;align-items:flex-start;gap:12px;padding:11px 0;min-height:44px}
#kr-datenschutz .kr-row strong {font-weight:600;line-height:1.3}
#kr-datenschutz .kr-row span span {font-size:14px;color:var(--k-sub);margin-top:3px;line-height:1.36}
#kr-datenschutz .kr-row input {display:block;position:static;appearance:auto;width:20px;height:20px;flex:none;opacity:1;accent-color:var(--k-ink);margin:0 0 0 auto;clip-path:none;transform:none}
#kr-datenschutz p {font-size:14px;color:var(--k-sub);margin:0 0 9px}
#kr-datenschutz details {border-top:1px solid var(--k-line);font-size:14px}
#kr-datenschutz summary,#kr-datenschutz a {display:flex;align-items:center;min-height:44px;list-style:none;text-decoration:underline;text-underline-offset:3px;font-size:14px}
#kr-datenschutz summary::-webkit-details-marker {display:none}
#kr-datenschutz .kr-more {display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#kr-datenschutz .kr-more p {margin:0;flex:1 1 11em}
#kr-datenschutz .kr-buttons {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}
#kr-datenschutz .kr-buttons button {display:block;min-height:44px;border:1px solid var(--k-ink);border-radius:3px;text-align:center;padding:5px;font-weight:500;font-size:14px;line-height:1.24}
#kr-datenschutz .kr-buttons button:only-child,#kr-datenschutz .kr-keep {grid-column:1/-1}
@media (hover:hover) {#kr-datenschutz button:hover {background:#e8e7e2}}
@container (max-width:350px) {#kr-datenschutz .kr-open {padding:5px 10px;gap:7px;font-size:14px}#kr-datenschutz .kr-body {padding:0 10px 12px}}
@media print {#kr-datenschutz{display:none!important}}`;
  function mount({site, en=false, anchor, read, save, privacy, home=false, onToggle, controller}) {
    if (!['karriaro','webdesign','mesitara','profil','folio'].includes(site)) throw Error('Unknown consent profile');
    const t=(de,english)=>en?english:de;
    const web=site==='webdesign', dach=site==='karriaro', mes=site==='mesitara', folio=site==='folio';
    const element=make('section');
    element.id='kr-datenschutz';
    if (document.getElementById(element.id)) throw Error('Duplicate privacy control');
    element.lang=en?'en':'de';
    element.setAttribute('aria-label',t('Datenschutzeinstellungen','Privacy settings'));
    const title=web?t('Besuchsanalyse & Google Ads','Analytics & Google Ads'):t('Besuchsanalyse','Visit analytics');
    const trigger=button('kr-open');
    const status=make('span','kr-state');
    status.setAttribute('aria-live','polite');
    const icon=make('span','kr-plus');
    icon.setAttribute('aria-hidden','true');
    trigger.append(make('span','',title),status,icon);
    trigger.dataset.consentAction='options';
    const panel=make('div','kr-body');
    panel.id=dach?'loupe-choice':'privacy-choice-panel';
    panel.hidden=true;
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    const note=make('p','kr-note');
    panel.append(note);
    const fields={};
    function option(id,name,description) {
      const row=make('label','kr-row'), text=make('span'), input=make('input');
      input.type='checkbox'; input.id='privacy-'+id; input.dataset.purpose=id; input.name=id;
      input.autocomplete='off';
      text.append(make('strong','',name),make('span','',description));
      row.append(text,input);
      panel.append(row);
      fields[id]=input;
    }
    const timing=home?t('Seiten-, Abschnitts- und Dialogzeiten','time on pages, sections and the reopened settings'):t('Seiten und aktive Zeiten','pages and active time');
    if (web) option('statistics', t('Besuchsanalyse mit Preisen','Analytics including prices'),
      t('Um das Angebot zu verbessern, erfasst Karriaro per Browserkennung '+timing+', Gerät, Region und Werkzeugnutzung. Leistungen, Extras, Betreuung und Preise bleiben bis zu 7 Tage gespeichert.',
        'To improve our services, Karriaro uses a browser ID to measure '+timing+', device, region and tool use. We keep your selected services, extras, maintenance and prices for up to 7 days.'));
    else if (folio) option('statistics',t('Statistik mit Plausible','Plausible analytics'),
      t('Karriaro misst Seitenaufrufe und die Nutzung der Profilerstellung. Plausible Insights OÜ (Estland) verarbeitet dafür Seitenadresse, Herkunft, Ereignisse, Gerät, Browser und IP-Adresse.',
        'Karriaro measures page views and use of the profile builder. Plausible Insights OÜ (Estonia) processes page address, referrer, events, device, browser and IP address.'));
    else if (site==='profil') option('statistics',t('Besuchsanalyse mit Loupe','Visit analytics with Loupe'),
      t('Um mein Angebot zu verbessern, werte ich mit Loupe per Browserkennung und IP-Adresse Seiten, Klicks, aktive Zeit, Gerät und ungefähren Standort aus.',
        'To improve my services, I use Loupe with a browser ID and your IP address to analyse pages, clicks, active time, device and approximate location.'));
    else option('statistics',t('Besuchsanalyse mit Loupe','Visit analytics with Loupe'),
      t('Um die Website zu verbessern, erfasst '+(mes?'Mesitara':'Karriaro')+' per Browserkennung '+timing+', Scrolltiefe, Herkunft, Gerät und Region.',
        'To improve the website, '+(mes?'Mesitara':'Karriaro')+' uses a browser ID to measure '+timing+', scroll depth, referrer, device and region.'));
    if (dach || mes) option('clicks',t('Angebote und Kontaktklicks','Products and contact clicks'),
      mes?t('Zusätzlich Klicks auf Funktionen, Preise, Beratung, Pilot und Migration auswerten.','Also analyse clicks on features, pricing, advice, pilot and migration.'):
        t('Zusätzlich auswerten, welche Produkte Sie wählen und wann Sie Kontakt anklicken.','Also analyse your product selections and contact clicks.'));
    if (web) {
      option('returning',t('Wiederkehrende Besuche','Repeat visits'),
        t('Diesen Browser 30 Tage per Zufallskennung wiedererkennen, um erneute Besuche zu zählen.','Use a random ID for 30 days to recognise this browser and count repeat visits.'));
      option('ads','Google Ads',t('Google Ireland nutzt Cookies, um Anfragen nach Anzeigenklicks zu messen. Klick- und Gerätedaten können in die USA gelangen.',
        'Google Ireland uses cookies to measure enquiries after ad clicks. Click and device data may be processed in the US.'));
    }
    const details=make('details');
    details.append(make('summary','',folio?t('Daten und Cookies','Data and cookies'):t('Daten und Speicherfristen','Data and retention')));
    const info=(a,b)=>details.append(make('p','',t(a,b)));
    if (folio) info('Für Anmeldung und Sitzung bleiben notwendige Cookies unabhängig von Ihrer Wahl aktiv. Die Analyse verwendet keine Cookies. Die Kennung wechselt täglich. Die Wahl bleibt lokal bis zur Änderung, Löschung oder neuen Version gespeichert. Bei Widerruf laden wir die Seite neu.',
      'Essential cookies for login and sessions stay active regardless of your choice. Analytics use no cookies. The identifier changes daily. Your choice is saved locally until you change it, clear it or the version changes. Withdrawal reloads the page.');
    else {
      info('Loupe speichert eine zufällige Kennung im Browser. Nach 30 Minuten ohne Aktivität beginnt ein neuer Besuch. Aufrufe, Uhrzeiten, verweisende Domain und ungefähre Region bleiben mit den Besuchsdaten bis zu 365 Tage bei Hetzner in Deutschland.',
        'Loupe stores a random ID in your browser. A new visit starts after 30 minutes of inactivity. Page views, times, referring domain and approximate region are kept with your visit data at Hetzner in Germany for up to 365 days.');
      if (home) info('Wir messen die aktive Zeit pro Seite, je Abschnitt der deutschen Startseite und beim erneuten Öffnen dieser Einstellungen. Ihre Auswahl werten wir dabei nicht aus.',
        'We measure active time on pages, sections of the German home page and reopened settings. We do not analyse your choices here.');
      if (web) info('Loupe erfasst die letzte Preisberechnung. Ihren Namen ordnen wir nur nach gesonderter Freigabe bei der Anfrage zu. Google Ads kann bei Freigabe die IP-Adresse, Klickkennungen und eine Versandbestätigung erhalten, keine Formularinhalte.',
        'Loupe records your last estimate. Linking a name requires separate permission when you enquire. With permission, Google Ads may receive IP address, click IDs and submission confirmation, but no form content.');
      if (site==='profil') info('Loupe erfasst Kampagnen, Technik, Ladezeiten, Abschnitte, Sprachwechsel, externe Links und das Kopieren der E-Mail-Adresse. Die Ortsschätzung reicht bis zur Stadt. Ein Firmennetzabgleich erfordert eine eigene Zustimmung.','Loupe measures campaigns, device information, load times, page sections, language changes, external links and copying the email address. Location estimates may include your city. Company network checks require separate consent.');
      if (mes) info('Die Region wird aus der IP-Adresse geschätzt. Zu den Gerätedaten gehören Browser und Betriebssystem.','The region is estimated from your IP address. Device information includes browser and operating system.');
      if (dach||mes) info('Bei freigegebenen Klicks speichern wir Kategorie und Uhrzeit.','For accepted click analytics we keep the category and time.');
      info('Die Wahl gilt in diesem Browser bis zu 180 Tage. Die Tageszählung ohne Besucherkennung läuft separat.',
        'Your choice lasts up to 180 days in this browser. Daily totals without visitor IDs are counted separately.');
    }
    const more=make('div','kr-more'), link=make('a','',t('Datenschutz','Privacy notice'));
    link.href=privacy;
    more.append(make('p','',t('Freiwillig. Hier jederzeit widerrufbar.','Optional. Withdraw here at any time.')),link);
    const actions=make('div','kr-buttons');
    const deny=button('kr-deny'), accept=button('kr-save',t('Auswahl speichern','Save selection'));
    const keep=button('kr-keep',t('Bisherige Wahl behalten','Keep previous choice'));
    deny.dataset.consentAction='deny';accept.dataset.consentAction='save';
    actions.append(deny,accept,keep);
    panel.append(details,more,actions);element.append(trigger,panel);
    const style=make('style','',css);document.head.append(style);
    if(anchor && anchor!==document.body && anchor.parentNode) anchor.after(element);
    else document.body.append(element);
    const sub=fields.clicks||fields.returning;
    function depend(){
      if(!sub)return;
      sub.disabled=!fields.statistics.checked||fields.statistics.disabled;
      sub.parentElement.hidden=sub.disabled;
      if (sub.disabled) sub.checked=false;
    }
    fields.statistics.addEventListener('change',depend);
    let initial;
    function refresh(){
      const s=read()||{};
      const blocked=!!s.blocked, limited=!!s.limited&&!!s.statistics;
      initial=JSON.stringify(s);
      const any=Object.keys(fields).some(k=>s[k]===true);
      status.textContent=!any||blocked?t('Aus','Off'):(!limited&&Object.keys(fields).every(k=>s[k]===true))?t('An','On'):t('Teils','Partial');
      note.hidden=!(limited||blocked);
      note.textContent=blocked?t('Ihr Browser signalisiert, dass Sie keine Messung wünschen. Optionale Dienste bleiben aus.','Your browser requests no tracking. Optional services stay off.'):
        limited?t('Ihre frühere Auswahl bleibt beim Schließen erhalten. Für die erweiterte Analyse ist eine neue Zustimmung nötig. Speichern ohne Analyse beendet die bisherige Freigabe.',
          'Closing keeps your earlier choice. Extended analytics need new consent. Saving without analytics ends the previous permission.'):'';
      for(const [k,input] of Object.entries(fields)){
        input.disabled=blocked;
        input.checked=!blocked&&s[k]===true&&!(limited&&k!=='ads');
      }
      depend();
      deny.textContent=any?t('Alle widerrufen','Withdraw all'):t('Alle ablehnen','Decline all');
      accept.hidden=blocked;keep.hidden=!limited||blocked;
      if(blocked)deny.style.gridColumn='1/-1';else deny.style.removeProperty('grid-column');
    }
    function visible(){
      if (panel.hidden || !panel.hasAttribute('open'))return false;
      const r=panel.getBoundingClientRect();
      const top=window.visualViewport?.offsetTop||0;
      const h=window.visualViewport?.height||innerHeight;
      return r.width>0 && r.height>0 && Math.min(r.bottom,top+h)-Math.max(r.top,top)>=Math.min(h,r.height)*0.45;
    }
    function setOpen(on,focus=false){
      refresh();
      panel.hidden=!on;
      panel.toggleAttribute('open',on);
      trigger.setAttribute('aria-expanded',String(on));
      details.open=false;
      if(on) trigger.scrollIntoView?.({block:'start',behavior:'instant'});
      if(focus)trigger.focus({preventScroll:true});
      if(onToggle)onToggle(on);
      window.dispatchEvent(new Event('karriaro:privacy-panel'));
    }
    function toggle(){setOpen(panel.hidden,true)}
    function close(){if(!panel.hidden)setOpen(false,true)}
    trigger.addEventListener('click',toggle);
    keep.addEventListener('click',close);
    element.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close()}});
    function commit(allow){
      if(panel.hidden)return;
      const current=read()||{};
      if (allow&&(current.blocked||JSON.stringify(current)!==initial)){refresh();return}
      const selected={};
      for (const [k,v] of Object.entries(fields))selected[k]=allow&&!v.disabled&&v.checked;
      if(!selected.statistics){if(fields.clicks)selected.clicks=false;if(fields.returning)selected.returning=false}
      close();
      save(selected);
      refresh();
    }
    accept.addEventListener('click',()=>commit(true));
    deny.addEventListener('click',()=>commit(false));
    refresh();
    return {element,trigger,panel,refresh,close,toggle,visible,destroy(){element.remove();style.remove()}};
  }
  window.KarriaroDatenschutz=Object.freeze({mount,version:'1.0.0'});
})();
/* karriaro-datenschutz:end */
;
/* Optional first-party audience analytics. No tracker request before consent. */
(() => {
  'use strict';
  if (window.top !== window.self || window.KarriaroShowcase || window.profileLanguageRedirect)
    return;
  const en = document.documentElement.lang.startsWith('en');
  const key = 'karriaro-statistics-consent-v1',
    days = 180,
    version = 1;
  const blocked = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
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
    loaded = false;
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
    if (blocked() || choice !== 'accepted' || !allowedHosts.includes(location.hostname)) return;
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
  const anchor = document.querySelector('#contact footer, body > footer') || document.querySelector('footer');
  if (!anchor || !window.KarriaroDatenschutz || !personal) return;
  const ui = window.KarriaroDatenschutz.mount({
    site: 'profil', en, anchor,
    privacy: (en ? '/en' : '') + '/datenschutz.html#aufrufe',
    read: () => ({ statistics: !blocked() && choice === 'accepted' && expires > Date.now(), blocked: blocked() }),
    save: ({statistics}) => choose(statistics === true && !blocked() ? 'accepted' : 'denied')
  });
  if (document.body.classList.contains('legal-page')) ui.element.style.width = 'min(528px, calc(100% - 32px))';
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
    ui.refresh();
  }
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
    if (blocked() || choice !== 'accepted') stop();
    else if (old !== 'accepted') start();
    if (choice !== old) ui.close();
    ui.refresh();
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    volatile = false;
    syncChoice();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncChoice();
  });
  syncChoice();
})();
