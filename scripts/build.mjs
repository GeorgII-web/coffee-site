// Builds the site into _site/: one page per language from the index.html template.
//   i18n/<lang>.json  every text of the site (en is the reference: the others must have the same keys)
//   data/packs.json   coffee bags: brand and language-neutral facts (texts per bag are in i18n packs.<id>)
//   data/menu.json    café menu: item ids and prices (names are in i18n menu.items)
//   data/origins.json farms on the Origins map (texts in i18n origins.farms); world.svg from scripts/world-map.py
//   data/legal.json   operator data for the legal pages, shipping, order endpoint (Formspree); TODO values are warned
//   legal/<lang>/<page>.html  imprint, privacy, terms (body HTML, [[key]] = a value of data/legal.json),
//                     put into the page.html template
// English goes to _site/, the others to _site/<lang>/; legal pages to <lang dir><page>/.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAGS } from './flags.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const readJson = path => JSON.parse(readFileSync(join(root, path), 'utf8'));

const { brand, packs } = readJson('data/packs.json');
const menu = readJson('data/menu.json');
const legal = readJson('data/legal.json');
const { farms } = readJson('data/origins.json');
const template = readFileSync(join(root, 'index.html'), 'utf8');
const pageTemplate = readFileSync(join(root, 'page.html'), 'utf8');
const LEGAL_PAGES = ['imprint', 'privacy', 'terms'];
const DEFAULT = 'en';
const langs = readdirSync(join(root, 'i18n')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  .sort((a, b) => (a === DEFAULT ? -1 : b === DEFAULT ? 1 : a.localeCompare(b)));
const texts = Object.fromEntries(langs.map(l => [l, readJson(`i18n/${l}.json`)]));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const plusYear = iso => { const d = new Date(iso); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10); };
const pageDir = lang => (lang === DEFAULT ? '' : `${lang}/`);
// link from a page (up = path to the site root) to a page (slug '' = home) of a language
const pageHref = (up, lang, slug = '') => (up + pageDir(lang) + (slug ? `${slug}/` : '')) || './';

// every language needs every key of the reference language (arrays: same length)
function sameKeys(ref, other, path, lang) {
  if (Array.isArray(ref)) {
    if (!Array.isArray(other) || other.length !== ref.length) throw new Error(`i18n/${lang}.json: "${path}" must be a list of ${ref.length}`);
    ref.forEach((r, i) => sameKeys(r, other[i], `${path}[${i}]`, lang));
  } else if (ref && typeof ref === 'object') {
    for (const k of Object.keys(ref)) {
      if (!(k in (other ?? {}))) throw new Error(`i18n/${lang}.json: missing "${path ? path + '.' : ''}${k}"`);
      sameKeys(ref[k], other[k], path ? `${path}.${k}` : k, lang);
    }
  }
}
for (const l of langs) sameKeys(texts[DEFAULT], texts[l], '', l);

// label hints for the zoomed view: field names explain themselves via pack.hints, known values via pack.glossary
const hinted = (text, hint) => hint ? `<span class="hint" data-hint="${esc(hint)}">${esc(text)}</span>` : esc(text);
const termHint = (t, text) => Object.values(t.pack.glossary).find(g => g.term.toLowerCase() === text.toLowerCase())?.hint;
// "Bourbon, Typica" -> each known term gets its own hint
const terms = (t, text) => text.split(', ').map(x => hinted(x, termHint(t, x))).join(', ');

for (const p of packs) {
  for (const key of ['id', 'color', 'ink', 'name', 'roasted', 'weight', 'price']) {
    if (p[key] === undefined || p[key] === '') throw new Error(`data/packs.json: pack "${p.id ?? '?'}" misses "${key}"`);
  }
  for (const l of langs) {
    const t = texts[l].packs[p.id];
    if (!t?.country || !t?.process) throw new Error(`i18n/${l}.json: packs.${p.id} needs "country" and "process"`);
    if (!termHint(texts[l], t.process)) console.warn(`i18n/${l}.json: process "${t.process}" of pack ${p.id} has no pack.glossary entry (no hint)`);
  }
}

for (const f of farms) {
  if (!FLAGS[f.country]) throw new Error(`data/origins.json: farm "${f.id}" needs a country code with a flag in scripts/flags.mjs (got "${f.country}")`);
  if (f.pack && !packs.some(p => p.id === f.pack)) throw new Error(`data/origins.json: farm "${f.id}" names unknown pack "${f.pack}"`);
  for (const l of langs) {
    const t = texts[l].origins.farms[f.id];
    if (!t?.name || !t?.country || !t?.process || !t?.story) throw new Error(`i18n/${l}.json: origins.farms.${f.id} needs name, country, process, story`);
  }
}

// Wordmark: "Λ" in brand.wordmark is drawn as an A without crossbar (the fonts have no Greek glyphs).
const wordmark = esc(brand.wordmark ?? brand.name).replace(/Λ/g, '<span class="wm-lambda"></span>');
const field = (label, value, hint, html = esc(value)) => value ? `<div class="f"><dt>${hinted(label, hint)}</dt><dd>${html}</dd></div>` : '';

// the closed bag: side gussets, top seal and the printed front (also used for the hero collage)
const packFront = (p, i) => `<div class="pack-side pack-left"></div><div class="pack-side pack-right"></div>
    <div class="pack-seal pack-seal-front"></div><div class="pack-seal pack-seal-back"></div>
    <div class="pack-face pack-front">
      <div class="pack-zip"></div><div class="pack-creases"></div><div class="pack-gusset"></div>
      <div class="pack-wordmark">${wordmark}</div>
      <div class="pack-sticker">
        <span>${esc(i.country)}</span>
        <div class="rule"><strong>${esc(p.name)}</strong></div>
        <span>${esc(i.process)}</span>
      </div>
    </div>`;

// buttons over the bag (zoomed view): light paper under dark print, dark paper under light print
const lightness = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const paper = p => lightness(p.ink) < 0.5 ? '#fbf7ef' : '#16120f';

// hero collage: every bag, front only; the first is shown, an inline script in index.html picks a random one
const renderHeroBags = t => packs.map((p, n) => `<div class="pack hero-bag" style="--pack:${esc(p.color)};--pack-ink:${esc(p.ink)}"${n ? ' hidden' : ''}><div class="pack-flip">
    ${packFront(p, t.packs[p.id])}
  </div></div>`).join('\n');

function renderPack(p, t) {
  const L = t.pack, H = t.pack.hints;
  const i = t.packs[p.id];
  const money = n => new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'EUR' }).format(n);
  const date = iso => new Intl.DateTimeFormat(t.locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
  const perKg = p.price / p.weight * 1000;
  return `
<article class="pack" style="--pack:${esc(p.color)};--pack-ink:${esc(p.ink)};--pack-paper:${paper(p)}" data-id="${esc(p.id)}">
  <div class="pack-flip">
${packFront(p, i)}
    <div class="pack-face pack-back">
      <div class="pack-zip"></div><div class="pack-creases"></div><div class="pack-gusset"></div>
      <div class="pack-valve"></div>
      <div class="pack-label">
        <div class="band">${[i.country, p.name, i.lot].filter(Boolean).map(x => terms(t, x)).join(' <i>|</i> ')}</div>
        <dl class="grid">
          ${field(L.region, p.region, H.region)}${field(L.farm, i.farm, H.farm)}
          ${field(L.variety, p.variety, H.variety, terms(t, p.variety ?? ''))}${field(L.process, i.process, H.process, terms(t, i.process))}
          ${field(L.altitude, p.altitude, H.altitude)}
        </dl>
        <div class="band">${(i.tags ?? []).map(x => terms(t, x)).join(' <i>|</i> ')}</div>
        <dl class="grid">
          <div class="f wide"><dt>${hinted(L.taste, H.taste)}</dt><dd>${(i.taste ?? []).map(esc).join(', ')}</dd></div>
          ${field(L.roasted, date(p.roasted), H.roasted)}${field(L.bestBefore, date(p.bestBefore ?? plusYear(p.roasted)), H.bestBefore)}
        </dl>
        <div class="price">${p.weight}g <i>|</i> ${money(p.price)} <small>(${money(perKg)} / kg)</small></div>
        <div class="band foot">${esc(brand.name)} <i>|</i> ${esc(brand.address)} <i>|</i> ${esc(brand.url)}</div>
      </div>
    </div>
  </div>
  <div class="pack-actions">
    <button class="btn small add" type="button" data-id="${esc(p.id)}" data-name="${esc(p.name)}" data-price="${p.price}" data-weight="${p.weight}" data-color="${esc(p.color)}" data-ink="${esc(p.ink)}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>${esc(L.add)} · ${money(p.price)}</button>
  </div>
</article>`;
}

// texts with {placeholders} that become links; the text is escaped, the links are not
const withLinks = (text, links) => esc(text).replace(/{(\w+)}/g, (m, k) => links[k] ?? m);

function langSwitch(t, lang, up, slug) {
  return `      <details class="lang-switch">\n`
    + `        <summary aria-label="${esc(t.nav.language)}">${esc(t.name)}</summary>\n`
    + `        <nav class="lang-menu" aria-label="${esc(t.nav.language)}">`
    + langs.map(l => `<a href="${pageHref(up, l, slug)}" hreflang="${l}"${l === lang ? ' aria-current="page"' : ''}>${esc(texts[l].name)}</a>`).join('')
    + '</nav>\n      </details>';
}

// blocks both templates use; here = path from the page to its language's home
function commonBlocks(t, lang, up, here, slug) {
  const link = (page, label, hash = '') => `<a href="${here}${page}/${hash}">${esc(label)}</a>`;
  return {
    root: up,
    alternates: langs.map(l => `  <link rel="alternate" hreflang="${l}" href="${pageHref(up, l, slug)}">`).join('\n'),
    langSwitch: langSwitch(t, lang, up, slug),
    legalLinks: `<nav class="footer-links">${LEGAL_PAGES.map(p => link(p, t.legal[p])).join('')}`
      + `<button type="button" class="notice-open">${esc(t.legal.notice.title)}</button></nav>`,
    noticeText: withLinks(t.legal.notice.text, { privacy: link('privacy', t.legal.privacy) }),
    jsTexts: JSON.stringify({ locale: t.locale, nav: t.nav, visit: { openNow: t.visit.openNow, closedNow: t.visit.closedNow }, menu: { next: t.menu.next }, pack: t.pack, cart: t.cart,
      shipping: { price: legal.shipping.price, freeFrom: legal.shipping.freeFrom }, orderEndpoint: legal.orderEndpoint }).replace(/</g, '\\u003c'),
    _link: link,
  };
}

function fill(tpl, t, lang, html, file) {
  return tpl
    .replace(/{{{\s*([\w.]+)\s*}}}/g, (_, key) => {
      if (!(key in html)) throw new Error(`${file}: unknown block {{{${key}}}}`);
      return html[key];
    })
    .replace(/{{\s*([\w.]+)\s*}}/g, (_, key) => {
      if (key === 'root') return html.root;
      if (key === 'lang') return lang;
      const value = get(t, key);
      if (typeof value !== 'string') throw new Error(`i18n/${lang}.json: missing text "${key}"`);
      return esc(value);
    });
}

// Origins: pins on the dotted world map (same bounds as scripts/world-map.py) and one card per farm
const MAP = { north: 80, south: -58 };
function renderOrigins(t) {
  const O = t.origins;
  const month = m => new Intl.DateTimeFormat(t.locale, { month: 'short' }).format(new Date(2026, m - 1, 15));
  const no = i => String(i + 1).padStart(2, '0');
  const flag = f => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[f.country]}</svg>`;
  const pins = farms.map((f, i) => {
    const x = ((f.lon + 180) / 360 * 100).toFixed(2), y = ((MAP.north - f.lat) / (MAP.north - MAP.south) * 100).toFixed(2);
    return `          <a class="pin${x > 60 ? ' pin-left' : ''}" href="#farm-${f.id}" data-farm="${f.id}" style="left:${x}%;top:${y}%" aria-label="${esc(O.farms[f.id].name)}, ${esc(O.farms[f.id].country)}"><b><span>${no(i)}</span>${flag(f)}${esc(O.farms[f.id].country)}</b></a>`;
  }).join('\n');
  const cards = farms.map((f, i) => {
    const tf = O.farms[f.id];
    const pack = f.pack && packs.find(p => p.id === f.pack);
    const row = (label, value) => `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
    return `        <article class="farm" id="farm-${f.id}" data-farm="${f.id}">
          <p class="farm-head"><span>${no(i)}</span>${flag(f)}${esc(tf.country)}</p>
          <h3>${esc(tf.name)}</h3>
          <p class="farm-story">${esc(tf.story)}</p>
          <dl class="farm-params">${[
            row(O.params.region, esc(f.region)),
            row(O.params.altitude, esc(f.altitude)),
            row(O.params.variety, esc(f.variety)),
            row(O.params.process, esc(tf.process)),
            row(O.params.harvest, `${month(f.harvest[0])} – ${month(f.harvest[1])}`),
            pack ? row(O.params.coffee, `<a href="#beans">${esc(pack.name)}</a>`) : '',
          ].join('')}</dl>
        </article>`;
  }).join('\n');
  return `      <div class="origins-map" role="group" aria-label="${esc(t.nav.origins)}">\n${pins}\n      </div>\n      <div class="farms">\n${cards}\n      </div>`;
}

function renderPage(lang) {
  const t = texts[lang];
  const up = lang === DEFAULT ? '' : '../';
  const money = n => new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'EUR' }).format(n);
  const common = commonBlocks(t, lang, up, '', '');
  const link = common._link;
  const html = {
    ...common,
    checkoutAccept: withLinks(t.cart.accept, { terms: link('terms', t.legal.termsShort), withdrawal: link('terms', t.legal.withdrawal, '#withdrawal') }),
    checkoutPrivacy: withLinks(t.cart.privacy, { privacy: link('privacy', t.legal.privacy) }),
    priceNote: withLinks(t.legal.priceNote, { shipping: link('terms', t.legal.shippingLink) }),
    menuLists: Object.entries(menu).map(([tab, items], n) =>
      `      <ul class="menu-list" data-panel="${tab}"${n ? ' hidden' : ''}>\n`
      + items.map(it => {
        const name = t.menu.items[it.id];
        if (!name) throw new Error(`i18n/${lang}.json: missing "menu.items.${it.id}"`);
        return `        <li><span>${esc(name)}</span><i></i><b>${money(it.price)}</b></li>`;
      }).join('\n')
      + '\n      </ul>').join('\n'),
    packs: packs.map(p => renderPack(p, t)).join('\n'),
    heroBags: renderHeroBags(t),
    origins: renderOrigins(t),
    stats: t.about.stats.map(s => `        <li><b>${esc(s.value)}</b><span>${esc(s.label)}</span></li>`).join('\n'),
    hours: t.visit.hours.map(h => `          <tr><td>${esc(h.days)}</td><td>${esc(h.time)}</td></tr>`).join('\n'),
  };
  return fill(template, t, lang, html, 'index.html');
}

const legalValues = {
  ...legal,
  shippingPrice: lang => new Intl.NumberFormat(texts[lang].locale, { style: 'currency', currency: 'EUR' }).format(legal.shipping.price),
  freeFrom: lang => new Intl.NumberFormat(texts[lang].locale, { style: 'currency', currency: 'EUR' }).format(legal.shipping.freeFrom),
  area: legal.shipping.area,
  updated: lang => new Intl.DateTimeFormat(texts[lang].locale, { dateStyle: 'long' }).format(new Date(legal.updated)),
};

function renderLegal(lang, slug) {
  const t = texts[lang];
  const up = lang === DEFAULT ? '../' : '../../';
  const file = `legal/${lang}/${slug}.html`;
  const body = readFileSync(join(root, file), 'utf8').replace(/\[\[(\w+)\]\]/g, (_, key) => {
    const v = legalValues[key];
    if (v === undefined || typeof v === 'object') throw new Error(`${file}: unknown value [[${key}]]`);
    return esc(typeof v === 'function' ? v(lang) : v);
  });
  const html = {
    ...commonBlocks(t, lang, up, '../', slug),
    title: esc(t.legal[slug]),
    body: (lang === 'de' ? '' : `<p class="legal-note">${esc(t.legal.translation)}</p>\n`) + body,
  };
  return fill(pageTemplate, t, lang, html, 'page.html');
}

for (const lang of langs) {
  const dir = join(out, pageDir(lang));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), renderPage(lang));
  for (const slug of LEGAL_PAGES) {
    mkdirSync(join(dir, slug), { recursive: true });
    writeFileSync(join(dir, slug, 'index.html'), renderLegal(lang, slug));
  }
}
for (const f of ['style.css', 'packs.css', 'common.js', 'script.js', 'favicon.svg', 'world.svg']) copyFileSync(join(root, f), join(out, f));
mkdirSync(join(out, 'fonts'), { recursive: true });
for (const f of readdirSync(join(root, 'fonts'))) copyFileSync(join(root, 'fonts', f), join(out, 'fonts', f));
const todo = Object.entries({ ...legal, ...legal.shipping }).filter(([, v]) => typeof v === 'string' && v.startsWith('TODO'));
if (todo.length) console.warn(`data/legal.json: fill in before going live: ${todo.map(([k]) => k).join(', ')}`);
console.log(`built _site/ in ${langs.join(', ')} with ${packs.length} packs`);
