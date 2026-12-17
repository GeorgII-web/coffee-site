// mobile nav
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.addEventListener('click', e => {
  if (e.target.tagName === 'A') links.classList.remove('open');
});

// menu tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.menu-list').forEach(list => {
      list.hidden = list.dataset.panel !== tab.dataset.tab;
    });
  });
});

// coffee packs: a click opens the bag full screen and turns it to the back label;
// there a click on the bag (or "Turn over") keeps turning it, and "Add to bag" / close stay at hand
const modal = document.createElement('div');
modal.className = 'pack-modal';
modal.hidden = true;
modal.setAttribute('role', 'dialog');
modal.setAttribute('aria-modal', 'true');
modal.innerHTML = `<button class="pack-modal-close" type="button" aria-label="${T.pack.close}">×</button>`
  + '<div class="pack-modal-stage"></div><div class="pack-modal-actions"></div>';
document.body.appendChild(modal);
const stage = modal.querySelector('.pack-modal-stage');
const modalActions = modal.querySelector('.pack-modal-actions');

function fitStage() {
  // the bag is 280 x 296 plus room for its turn; leave space for the buttons below
  stage.style.zoom = Math.max(1, Math.min((innerWidth * 0.9) / 320, (innerHeight - 170) / 330)).toFixed(2);
}

// the open bag lives in the URL so it can be shared: #bag=<id> (label side), #bag=<id>&side=front
const bagFromUrl = () => {
  const q = new URLSearchParams(location.hash.slice(1));
  const pack = q.get('bag') && document.querySelector(`.packs .pack[data-id="${CSS.escape(q.get('bag'))}"]`);
  return pack ? { pack, front: q.get('side') === 'front' } : null;
};
const bagHash = (id, front) => `#bag=${encodeURIComponent(id)}${front ? '&side=front' : ''}`;
let pushedBag = false; // the open bag added a history entry: Back closes it

function openPack(pack, { front = false, fromHistory = false } = {}) {
  if (!fromHistory) {
    history.pushState(null, '', bagHash(pack.dataset.id, front));
    pushedBag = true;
  }
  const big = pack.cloneNode(true);
  big.classList.remove('flipped');
  const actions = big.querySelector('.pack-actions');
  actions.remove();
  stage.replaceChildren(big);
  modalActions.replaceChildren(...actions.children);
  // the buttons sit outside the bag: give them its colours for the zoomed view (packs.css)
  for (const v of ['--pack', '--pack-ink', '--pack-paper']) modalActions.style.setProperty(v, pack.style.getPropertyValue(v));
  const flipper = big.querySelector('.pack-flip');
  // turn and zoom run together: to the back zooms into the label, to the front zooms out
  const flip = () => {
    if (big.classList.contains('flipped')) { big.classList.remove('flipped'); zoomOut(); }
    else { zoomToLabel(); big.classList.add('flipped'); }
    history.replaceState(null, '', bagHash(pack.dataset.id, !big.classList.contains('flipped')));
  };
  flipper.addEventListener('click', flip);
  modalActions.querySelector('.add').addEventListener('click', e => addToCart(e.currentTarget.dataset.id));
  fitStage();
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  // next frames: fade in, then turn to the back label (unless the link asked for the front)
  requestAnimationFrame(() => requestAnimationFrame(() => {
    modal.classList.add('open');
    if (!front) setTimeout(flip, 250);
  }));
  modal.querySelector('.pack-modal-close').focus({ preventScroll: true });
}

// where the back label ends up once the bag is turned and the stage unzoomed: measured by applying that end state
// for a moment without transitions, so the zoom can start together with the turn
function labelRect() {
  const big = stage.querySelector('.pack'), flipper = big.querySelector('.pack-flip');
  const wasFlipped = big.classList.contains('flipped'), transform = stage.style.transform;
  flipper.style.transition = stage.style.transition = 'none';
  stage.style.transform = 'none';
  big.classList.add('flipped');
  const st = stage.getBoundingClientRect(), lb = big.querySelector('.pack-label').getBoundingClientRect();
  if (!wasFlipped) big.classList.remove('flipped');
  stage.style.transform = transform;
  void stage.offsetWidth; // commit the restored state before transitions come back
  flipper.style.transition = stage.style.transition = '';
  return { st, lb };
}

// zoom the stage so the back label nearly fills the screen (above the buttons).
// The stage has CSS zoom z: transform lengths are in its local px, i.e. screen px / z.
function zoomToLabel() {
  const { st, lb } = labelRect();
  const z = parseFloat(stage.style.zoom) || 1;
  const bottom = modalActions.getBoundingClientRect().top - 16;
  const s = Math.max(1, Math.min(innerWidth * 0.94 / lb.width, (bottom - 24) * 0.96 / lb.height));
  const cx = lb.left + lb.width / 2, cy = lb.top + lb.height / 2;
  stage.style.transformOrigin = `${(cx - st.left) / z}px ${(cy - st.top) / z}px`;
  stage.style.transform = `translate(${(innerWidth / 2 - cx) / z}px, ${((bottom + 8) / 2 - cy) / z}px) scale(${s.toFixed(3)})`;
  modal.classList.add('zoomed');
}
function zoomOut() {
  hideHint();
  stage.style.transform = '';
  modal.classList.remove('zoomed');
}

// hints on the zoomed label: hover (or tap) a dotted term to read what it means. The box sits outside the
// zoomed stage, so it keeps its normal size; a tap on a term shows the hint instead of turning the bag.
const hintBox = document.createElement('div');
hintBox.className = 'pack-hint';
hintBox.setAttribute('role', 'tooltip');
hintBox.hidden = true;
modal.append(hintBox);
let hintFor = null;
function showHint(el) {
  hintFor = el;
  hintBox.textContent = el.dataset.hint;
  hintBox.hidden = false;
  const r = el.getBoundingClientRect(), b = hintBox.getBoundingClientRect();
  const above = r.top - b.height - 12;
  hintBox.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - b.width / 2), innerWidth - b.width - 8)}px`;
  hintBox.style.top = `${above >= 8 ? above : r.bottom + 12}px`;
  requestAnimationFrame(() => hintBox.classList.add('show'));
}
function hideHint() {
  hintFor = null;
  hintBox.classList.remove('show');
  hintBox.hidden = true;
}
const hintAt = e => modal.classList.contains('zoomed') ? e.target.closest('.hint') : null;
modal.addEventListener('pointerover', e => { const h = hintAt(e); if (h && e.pointerType === 'mouse') showHint(h); });
modal.addEventListener('pointerout', e => { if (hintFor && e.pointerType === 'mouse' && !hintFor.contains(e.relatedTarget)) hideHint(); });
stage.addEventListener('click', e => {
  const h = hintAt(e);
  if (!h) return;
  e.stopPropagation();
  if (hintFor !== h) showHint(h);
}, true);

function closePack({ fromHistory = false } = {}) {
  if (!fromHistory) {
    if (pushedBag) history.back(); // removes the #bag entry; popstate finds no bag and does nothing more
    else history.replaceState(null, '', location.pathname + location.search);
  }
  pushedBag = false;
  zoomOut();
  modal.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { modal.hidden = true; stage.replaceChildren(); }, 300);
}

document.querySelectorAll('.packs .pack').forEach(pack => {
  pack.querySelector('.pack-flip').addEventListener('click', () => openPack(pack));
});
modal.querySelector('.pack-modal-close').addEventListener('click', closePack);
modal.addEventListener('click', e => { if (e.target === modal || e.target === stage) closePack(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden && cartBox.hidden) closePack(); }); // Esc closes the cart first
// Back / Forward and edited links: follow the #bag in the URL
addEventListener('popstate', () => {
  const bag = bagFromUrl();
  if (!bag) { if (modal.classList.contains('open')) closePack({ fromHistory: true }); return; }
  if (modal.hidden || stage.querySelector('.pack')?.dataset.id !== bag.pack.dataset.id) openPack(bag.pack, { front: bag.front, fromHistory: true });
});
// opened from a shared link
{
  const bag = bagFromUrl();
  if (bag) openPack(bag.pack, { front: bag.front, fromHistory: true });
}
addEventListener('resize', () => {
  if (modal.hidden) return;
  fitStage();
  if (modal.classList.contains('zoomed')) zoomToLabel();
});

// toast
const toast = document.getElementById('toast');
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// cart: [{ id, qty }] in localStorage; pack data comes from the "add" buttons
const cartPill = document.getElementById('cartPill');
const cartCount = document.getElementById('cartCount');
const cartBox = document.getElementById('cart');
const cartItems = document.getElementById('cartItems');
const orderForm = document.getElementById('orderForm');
const money = n => new Intl.NumberFormat(T.locale, { style: 'currency', currency: 'EUR' }).format(n);
const products = {};
document.querySelectorAll('.packs .add').forEach(b => {
  products[b.dataset.id] = { name: b.dataset.name, price: +b.dataset.price, weight: +b.dataset.weight, color: b.dataset.color, ink: b.dataset.ink };
});
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart') || '[]').filter(i => products[i?.id] && i.qty > 0); } catch {}

// shipping (data/legal.json): flat price, free from a subtotal
const subtotal = () => cart.reduce((sum, i) => sum + products[i.id].price * i.qty, 0);
const shippingCost = () => (subtotal() >= T.shipping.freeFrom ? 0 : T.shipping.price);
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}
function renderCart() {
  const qty = cart.reduce((n, i) => n + i.qty, 0);
  cartCount.textContent = qty;
  cartPill.hidden = qty === 0 && cartBox.hidden;
  cartItems.innerHTML = '';
  for (const i of cart) {
    const p = products[i.id];
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `<span class="cart-bag" aria-hidden="true"><i class="cb-seal"></i><i class="cb-mark"></i><i class="cb-sticker"><i></i><i></i><i></i></i></span>
      <div><h4></h4><small></small>
        <div class="cart-qty"><button type="button" data-d="-1">−</button><output></output><button type="button" data-d="1">+</button></div></div>
      <div class="cart-line"><b></b><button class="cart-rm" type="button"></button></div>`;
    const bag = li.querySelector('.cart-bag');
    bag.style.setProperty('--c', p.color);
    bag.style.setProperty('--k', p.ink);
    li.querySelector('h4').textContent = p.name;
    li.querySelector('small').textContent = `${p.weight} g · ${money(p.price)}`;
    li.querySelector('output').textContent = i.qty;
    li.querySelector('.cart-line b').textContent = money(p.price * i.qty);
    li.querySelector('[data-d="-1"]').setAttribute('aria-label', T.cart.less);
    li.querySelector('[data-d="1"]').setAttribute('aria-label', T.cart.more);
    li.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
      i.qty += +b.dataset.d;
      cart = cart.filter(x => x.qty > 0);
      saveCart();
    }));
    const rm = li.querySelector('.cart-rm');
    rm.textContent = T.cart.remove;
    rm.addEventListener('click', () => { cart = cart.filter(x => x !== i); saveCart(); });
    cartItems.append(li);
  }
  const empty = cart.length === 0;
  document.getElementById('cartEmpty').hidden = !empty;
  document.getElementById('cartFoot').hidden = empty;
  const ship = shippingCost();
  const set = (cls, text) => cartBox.querySelectorAll(cls).forEach(el => { el.textContent = text; });
  set('.js-subtotal', money(subtotal()));
  set('.js-shipping', ship ? money(ship) : T.cart.free);
  set('.js-total', money(subtotal() + ship));
  set('.js-free', ship ? T.cart.freeFrom.replace('{amount}', money(T.shipping.freeFrom)) : '');
  set('.js-shipline', `${T.cart.shipping}: ${ship ? money(ship) : T.cart.free}`);
  if (empty && !orderForm.hidden) showStep('cart');
}
function addToCart(id) {
  const item = cart.find(i => i.id === id);
  if (item) item.qty++; else cart.push({ id, qty: 1 });
  saveCart();
  cartPill.style.setProperty('--hit', products[id].color); // the flash uses the added bag's colours
  cartPill.style.setProperty('--hit-ink', products[id].ink);
  cartPill.classList.remove('bump');
  void cartPill.offsetWidth; // restart the animation
  cartPill.classList.add('bump');
  showToast(T.pack.added.replace('{name}', products[id].name));
}
// drop the flash when it ends, so the button goes back to its always-on glow
cartPill.addEventListener('animationend', e => { if (e.target === cartPill && e.animationName.startsWith('pill-hit')) cartPill.classList.remove('bump'); });
document.querySelectorAll('.packs .add').forEach(btn => {
  btn.addEventListener('click', () => addToCart(btn.dataset.id));
});

function showStep(step) {
  cartBox.querySelectorAll('.cart-step').forEach(s => { s.hidden = s.dataset.step !== step; });
  cartBox.querySelector(`[data-step="${step}"] input`)?.focus();
}
function openCart() {
  showStep('cart');
  cartBox.hidden = false;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => cartBox.classList.add('open')));
}
function closeCart() {
  cartBox.classList.remove('open');
  if (modal.hidden) document.body.style.overflow = ''; // the cart can be opened over the bag view: keep it locked
  setTimeout(() => { cartBox.hidden = true; renderCart(); }, 400);
}
cartPill.addEventListener('click', openCart);
cartBox.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeCart));
cartBox.querySelectorAll('[data-to]').forEach(el => el.addEventListener('click', () => showStep(el.dataset.to)));
addEventListener('keydown', e => { if (e.key === 'Escape' && !cartBox.hidden) closeCart(); });

// order: sent to the order endpoint (Formspree, data/legal.json), which emails it to the shop.
// Customer data is not kept in the browser; on failure the cart stays and an error shows.
orderForm.addEventListener('submit', async e => {
  e.preventDefault();
  const submit = orderForm.querySelector('[type=submit]');
  const error = document.getElementById('orderError');
  const { name, phone, email, address } = Object.fromEntries(new FormData(orderForm));
  const id = 'MJ-' + Date.now().toString(36).toUpperCase().slice(-6);
  const ship = shippingCost();
  const lines = cart.map(i => `${i.qty} × ${products[i.id].name} (${products[i.id].weight} g) = ${money(products[i.id].price * i.qty)}`);
  const order = {
    _subject: `MIJOTA order ${id}`,
    order: id, name, phone, email, address,
    items: lines.join('\n'),
    subtotal: money(subtotal()), shipping: money(ship), total: money(subtotal() + ship),
    language: document.documentElement.lang,
  };
  error.hidden = true;
  submit.disabled = true;
  const text = submit.querySelector('.btn-label'); // only the label changes, the icon stays
  const label = text.textContent;
  text.textContent = T.cart.sending;
  try {
    const res = await fetch(T.orderEndpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(order),
    });
    if (!res.ok) throw new Error(`order endpoint: HTTP ${res.status}`);
  } catch (err) {
    console.error(err);
    error.hidden = false;
    return;
  } finally {
    submit.disabled = false;
    text.textContent = label;
  }
  document.getElementById('orderThanks').textContent = T.cart.thanks.replace('{id}', id).replace('{phone}', phone);
  cart = [];
  saveCart();
  orderForm.reset();
  showStep('done');
});
renderCart();

// open now (hours: [open, close] in minutes, index = Date.getDay())
const hours = [[600, 900], [450, 1080], [450, 1080], [450, 1080], [450, 1080], [450, 1080], [540, 1020]];
const now = new Date();
const mins = now.getHours() * 60 + now.getMinutes();
const [openAt, closeAt] = hours[now.getDay()];
const openNow = document.getElementById('openNow');
const isOpen = mins >= openAt && mins < closeAt;
openNow.textContent = '● ' + (isOpen ? T.visit.openNow : T.visit.closedNow);
openNow.classList.add(isOpen ? 'open' : 'closed');

// next Saturday market, counted in Heidelberg time (the visitor may be elsewhere)
{
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  const MARKET_CLOSES = 13 * 60; // the market is usually over by 13:00; after that count to next Saturday
  let days = (6 - today.getDay() + 7) % 7; // 0 on Saturday
  if (days === 0 && today.getHours() * 60 + today.getMinutes() >= MARKET_CLOSES) days = 7;
  const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  const date = new Intl.DateTimeFormat(T.locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(next);
  const N = T.menu.next;
  const box = document.getElementById('marketNext');
  const span = box.querySelector('span');
  if (days > 1) { // "in {n} days": the number gets its own big <b>
    const [before, after] = N.days.replace('{date}', date).split('{n}');
    const num = document.createElement('b');
    num.textContent = days;
    span.replaceChildren(before, num, after);
  } else span.textContent = days === 0 ? N.today : N.tomorrow;
  box.classList.toggle('today', days === 0);
  box.hidden = false;
}

// origins: hovering a farm card or its pin highlights both
document.querySelectorAll('.farm, .pin').forEach(el => {
  const both = () => document.querySelectorAll(`[data-farm="${el.dataset.farm}"]`);
  el.addEventListener('mouseenter', () => both().forEach(x => x.classList.add('is-active')));
  el.addEventListener('mouseleave', () => both().forEach(x => x.classList.remove('is-active')));
});
