const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
root.classList.add('js');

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
  img.src = source.src;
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
