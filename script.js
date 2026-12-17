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

// coffee packs: turn over to read the back label
document.querySelectorAll('.pack').forEach(pack => {
  const flip = () => pack.classList.toggle('flipped');
  pack.querySelector('.flip').addEventListener('click', flip);
  pack.querySelector('.pack-flip').addEventListener('click', flip);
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

// cart (kept in localStorage)
const cartPill = document.getElementById('cartPill');
const cartCount = document.getElementById('cartCount');
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
function renderCart() {
  cartCount.textContent = cart.length;
  cartPill.hidden = cart.length === 0;
}
document.querySelectorAll('.add').forEach(btn => {
  btn.addEventListener('click', () => {
    cart.push(btn.dataset.name);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    showToast(`${btn.dataset.name} added to your bag`);
  });
});
renderCart();

// open now (hours: [open, close] in minutes, index = Date.getDay())
const hours = [[600, 900], [450, 1080], [450, 1080], [450, 1080], [450, 1080], [450, 1080], [540, 1020]];
const now = new Date();
const mins = now.getHours() * 60 + now.getMinutes();
const [openAt, closeAt] = hours[now.getDay()];
const openNow = document.getElementById('openNow');
const isOpen = mins >= openAt && mins < closeAt;
openNow.textContent = isOpen ? '● Open now' : '● Closed right now';
openNow.classList.add(isOpen ? 'open' : 'closed');

// newsletter (no backend yet)
document.getElementById('newsletter').addEventListener('submit', e => {
  e.preventDefault();
  e.target.querySelector('.form-msg').textContent = 'Thanks! See you in your inbox. ☕';
  e.target.reset();
});

document.getElementById('year').textContent = now.getFullYear();
