const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open) links[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});

function highlightSection() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = bottom ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= 110);
  if (links[index]?.hasAttribute('aria-current')) return;
  links.forEach(link => link.removeAttribute('aria-current'));
  links[index]?.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
highlightSection();

const games = document.querySelector('#games');
const controls = document.querySelector('.controls');
const [prev, next] = controls.children;
function updateControls() {
  prev.disabled = games.scrollLeft < 1;
  next.disabled = games.scrollWidth - games.clientWidth - games.scrollLeft < 2;
}
function browse(direction) {
  const step = games.children[1].offsetLeft - games.children[0].offsetLeft;
  const count = Math.max(1, Math.round(games.clientWidth / step));
  games.scrollBy({ left: direction * step * count });
}
controls.hidden = false;
prev.addEventListener('click', () => browse(-1));
next.addEventListener('click', () => browse(1));
games.addEventListener('scroll', updateControls, { passive: true });
new ResizeObserver(updateControls).observe(games);
updateControls();

const filters = document.querySelector('.filters');
const search = document.querySelector('input[type=search]');
const projects = [...document.querySelectorAll('#list article')];
const more = document.querySelector('#more');
const empty = document.querySelector('.empty');
const summary = document.querySelector('[role=status]');
const pageSize = 6;
let category = filters.firstElementChild;
let expanded = false;

function showProjects() {
  const query = search.value.trim().toLowerCase();
  const all = category === filters.firstElementChild;
  const limit = expanded || !all || query ? Infinity : pageSize;
  let matches = 0;
  for (const card of projects) {
    const text = [card.dataset.repo, card.dataset.category, card.textContent].join(' ').toLowerCase();
    const match = (all || card.dataset.category === category.textContent) && text.includes(query);
    if (match) matches++;
    card.hidden = !match || matches > limit;
  }
  summary.textContent = '找到 ' + matches + ' 个项目';
  empty.hidden = matches !== 0;
  more.hidden = !all || !!query || matches <= pageSize;
  more.textContent = expanded ? '收起项目 ↑' : '查看全部 ' + matches + ' 个项目 ↓';
  highlightSection();
}
function selectCategory(button) {
  category.setAttribute('aria-pressed', 'false');
  category = button;
  category.setAttribute('aria-pressed', 'true');
  expanded = false;
  showProjects();
}
filters.addEventListener('click', event => {
  if (event.target.matches('button')) selectCategory(event.target);
});
search.addEventListener('input', showProjects);
empty.querySelector('button').addEventListener('click', () => {
  search.value = '';
  selectCategory(filters.firstElementChild);
  search.focus();
});
more.addEventListener('click', () => {
  expanded = !expanded;
  showProjects();
  if (expanded) {
    projects[pageSize].querySelector('a').focus({ preventScroll: true });
  } else {
    document.querySelector('#projects').scrollIntoView();
    filters.firstElementChild.focus({ preventScroll: true });
  }
});
filters.hidden = false;
search.parentElement.hidden = false;
showProjects();
