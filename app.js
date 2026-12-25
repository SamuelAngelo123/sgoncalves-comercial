const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
root.classList.add('js');

// Tema claro e escuro. O script do <head> já aplicou o tema inicial.
const themeKey = 'sg-landing-theme';
const themeButton = $('.theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
function savedTheme() {
  try { return localStorage.getItem(themeKey); } catch { return null; }
}
function paintShot(img) {
  const src = root.dataset.theme === 'dark' ? img.dataset.dark : img.dataset.light;
  if (img.getAttribute('src') !== src) img.src = src;
}
// Sem a versão escura, a captura clara continua no lugar
function watchShot(img) {
  img.addEventListener('error', () => {
    if (img.getAttribute('src') === img.dataset.dark) img.src = img.dataset.light;
  });
}
function setTheme(theme) {
  const dark = theme === 'dark';
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  $('meta[name="theme-color"]').content = dark ? '#131314' : '#f6f6f7';
  themeButton.setAttribute('aria-pressed', String(dark));
  $$('img[data-dark]').forEach(paintShot); // inclui a imagem ampliada, se estiver aberta
}
$$('img[data-dark]').forEach(watchShot);
setTheme(root.dataset.theme);
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(themeKey, theme); } catch { /* vale só para esta visita */ }
  setTheme(theme);
});
// Acompanha o aparelho enquanto a pessoa não escolher, e a escolha feita em outra aba
const syncTheme = () => setTheme(savedTheme() || (systemDark.matches ? 'dark' : 'light'));
systemDark.addEventListener('change', syncTheme);
addEventListener('storage', (e) => { if (e.key === themeKey) syncTheme(); });

// Menu no celular
const menu = $('.menu');
const nav = $('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Abas do tour
const tabs = $$('[role="tab"]');
const panelOf = (tab) => document.getElementById(tab.getAttribute('aria-controls'));
function selectTab(tab) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    panelOf(t).hidden = !on;
  }
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowDown: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});
selectTab(tabs[0]);

// Carrega as outras telas quando o tour se aproxima, para a troca de aba ser imediata
new IntersectionObserver((entries, observer) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  observer.disconnect();
  $$('.panel img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; img.decode().catch(() => {}); });
}, { rootMargin: '400px' }).observe($('.tabs'));

// Tela ampliada
const box = $('#lightbox');
const stage = $('.lb-stage', box);
function openShot(figure) {
  const source = $('img', figure);
  const img = new Image(2720, 1700);
  Object.assign(img.dataset, { light: source.dataset.light, dark: source.dataset.dark });
  watchShot(img);
  img.src = source.getAttribute('src');
  img.alt = source.alt;
  $('#lightbox-titulo').textContent = $('.zoom', figure).dataset.zoom;
  stage.replaceChildren(img);
  box.showModal();
  root.classList.add('locked');
  // Em tela estreita, começa depois do menu lateral da captura
  stage.scrollTop = 0;
  stage.scrollLeft = img.offsetWidth > stage.clientWidth && !figure.closest('.logins') ? img.offsetWidth * 0.185 : 0;
}
$$('.shot').forEach((figure) => {
  $('.zoom', figure).addEventListener('click', () => openShot(figure));
  $('.shot-view', figure).addEventListener('click', () => {
    $('.zoom', figure).focus({ preventScroll: true });
    openShot(figure);
  });
});
$('#lightbox-fechar').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.addEventListener('close', () => root.classList.remove('locked'));

// Copiar e-mail
const copy = $('#copiar');
const status = $('#copia-status');
copy.addEventListener('click', async () => {
  let message = 'E-mail copiado.';
  try {
    await navigator.clipboard.writeText(copy.dataset.mail);
  } catch {
    getSelection().selectAllChildren($('.mail'));
    message = 'Seu navegador bloqueou a cópia. O endereço está selecionado: copie pelo teclado ou pelo menu.';
  }
  status.textContent = '';
  requestAnimationFrame(() => { status.textContent = message; });
});
