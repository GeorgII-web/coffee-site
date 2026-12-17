// Builds the site into _site/: renders the coffee packs from data/packs.json into index.html.
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const config = JSON.parse(readFileSync(join(root, 'data/packs.json'), 'utf8'));
const { brand, labels, packs } = config;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => n.toFixed(2).replace('.', ',') + ' €';
const date = iso => iso.split('-').reverse().join('.');
const plusYear = iso => { const d = new Date(iso); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10); };

function validate(p) {
  for (const key of ['id', 'color', 'ink', 'country', 'name', 'process', 'roasted', 'weight', 'price']) {
    if (p[key] === undefined || p[key] === '') throw new Error(`pack "${p.id ?? '?'}": missing "${key}"`);
  }
}

const field = (label, value) => value ? `<div class="f"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>` : '';

function renderPack(p) {
  validate(p);
  const perKg = p.price / p.weight * 1000;
  const bestBefore = p.bestBefore ?? plusYear(p.roasted);
  return `
<article class="pack" style="--pack:${esc(p.color)};--pack-ink:${esc(p.ink)}" data-id="${esc(p.id)}">
  <div class="pack-flip">
    <div class="pack-face pack-front">
      <div class="pack-zip"></div>
      <div class="pack-wordmark">${esc(brand.name)}</div>
      <div class="pack-sticker">
        <span>${esc(p.country)}</span>
        <strong>${esc(p.name)}</strong>
        <span>${esc(p.process)}</span>
      </div>
    </div>
    <div class="pack-face pack-back">
      <div class="pack-zip"></div>
      <div class="pack-valve"></div>
      <div class="pack-label">
        <div class="band">${[p.country, p.name, p.lot].filter(Boolean).map(esc).join(' <i>|</i> ')}</div>
        <dl class="grid">
          ${field(labels.region, p.region)}${field(labels.farm, p.farm)}
          ${field(labels.variety, p.variety)}${field(labels.process, p.process)}
          ${field(labels.altitude, p.altitude)}
        </dl>
        <div class="band">${(p.tags ?? []).map(esc).join(' <i>|</i> ')}</div>
        <dl class="grid">
          <div class="f wide"><dt>${esc(labels.taste)}</dt><dd>${(p.taste ?? []).map(esc).join(', ')}</dd></div>
          ${field(labels.roasted, date(p.roasted))}${field(labels.bestBefore, date(bestBefore))}
        </dl>
        <div class="price">${p.weight}g <i>|</i> ${money(p.price)} <small>(${money(perKg)} / kg)</small></div>
        <div class="band foot">${esc(brand.name)} <i>|</i> ${esc(brand.address)} <i>|</i> ${esc(brand.url)}</div>
      </div>
    </div>
  </div>
  <div class="pack-actions">
    <button class="btn ghost small-ghost flip" type="button">${esc(labels.flip)}</button>
    <button class="btn small add" type="button" data-name="${esc(p.name)}">${esc(labels.add)} · ${money(p.price)}</button>
  </div>
</article>`;
}

const html = readFileSync(join(root, 'index.html'), 'utf8');
const marker = '<!-- packs -->';
if (!html.includes(marker)) throw new Error(`index.html has no ${marker} marker`);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html.replace(marker, packs.map(renderPack).join('\n')));
for (const f of ['style.css', 'packs.css', 'script.js']) copyFileSync(join(root, f), join(out, f));
console.log(`built _site/ with ${packs.length} packs`);
