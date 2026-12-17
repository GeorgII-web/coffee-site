// Shared by every page (home and legal pages): texts, theme, language dropdown, privacy notice, year.

// texts of the page language (set by the build in index.html)
const T = window.I18N;

// light / dark theme (initial theme is set in <head> before first paint)
const themeToggle = document.querySelector('.theme-toggle');
function renderThemeToggle() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.textContent = dark ? '☀\uFE0E' : '☾\uFE0E'; // \uFE0E: text glyph, not emoji
  themeToggle.setAttribute('aria-label', dark ? T.nav.themeToLight : T.nav.themeToDark);
}
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  sessionStorage.setItem('theme', next);
  renderThemeToggle();
});
// follow the system when it changes; this drops a choice made by hand
matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
  sessionStorage.removeItem('theme');
  document.documentElement.dataset.theme = e.matches ? 'light' : 'dark';
  renderThemeToggle();
});
renderThemeToggle();

// language dropdown: close on outside click and Esc
const langSwitch = document.querySelector('.lang-switch');
if (langSwitch) {
  document.addEventListener('click', e => { if (!langSwitch.contains(e.target)) langSwitch.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') langSwitch.open = false; });
}

// privacy notice: shown until confirmed; reopened from the footer
const notice = document.getElementById('notice');
const showNotice = () => { notice.hidden = false; requestAnimationFrame(() => notice.classList.add('show')); };
document.getElementById('noticeOk').addEventListener('click', () => {
  localStorage.setItem('notice', '1');
  notice.classList.remove('show');
  setTimeout(() => { notice.hidden = true; }, 300);
});
document.querySelector('.notice-open').addEventListener('click', showNotice);
if (!localStorage.getItem('notice')) showNotice();

document.getElementById('year').textContent = new Date().getFullYear();
