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
  if (games.children.length < 2) return;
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
let projects = [...document.querySelectorAll('#list article')];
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

// The hand-written cards double as the offline view and editorial overrides.
// Add newly discovered work first, retaining the original curated order below it.
function gameCard(game) {
  const card = games.firstElementChild.cloneNode(true);
  card.href = '/' + game.repo + '/';
  card.querySelector('strong').textContent = game.title;
  card.querySelector('small').textContent = game.genre;
  const image = card.querySelector('img');
  image.addEventListener('error', () => { image.src = 'assets/skyline.webp'; }, { once: true });
  image.src = game.image;
  return card;
}

function projectCard(project, game) {
  const card = document.createElement('article');
  const title = game?.title || project.repo;
  const repoLink = 'https://github.com/remixjc/' + project.repo;
  card.dataset.repo = project.repo;
  card.dataset.category = project.category;
  card.innerHTML = '<div class="project-name"><svg><use href="#code"/></svg>' +
    '<h3><a><svg><use href="#out"/></svg></a></h3></div><p></p>';
  const link = card.querySelector('a');
  link.prepend(title);
  link.href = repoLink;
  card.querySelector('p').textContent = game?.description || project.description ||
    (project.language ? project.language + ' 项目，查看 GitHub 仓库了解详情。' : '在 GitHub 上查看项目进展。');
  if (project.category === '游戏') card.querySelector('use').setAttribute('href', '#pad');
  if (game) {
    link.href = '/' + project.repo + '/';
    const source = document.createElement('a');
    source.className = 'source';
    source.href = repoLink;
    source.setAttribute('aria-label', title + ' 的 GitHub 仓库');
    source.innerHTML = '<svg><use href="#github"/></svg>';
    card.append(source);
  }
  return card;
}

function applyCatalog(data) {
  const playable = new Map(data.games.map(game => [game.repo, game]));
  const listed = new Set(data.projects.map(project => project.repo));
  const existing = new Set(projects.map(card => card.dataset.repo));
  const covers = new Map([...games.children].map(card => [card.pathname.split('/')[1], card]));
  const additions = data.games.filter(game => !covers.has(game.repo)).map(gameCard);
  const newProjects = data.projects.filter(project => !existing.has(project.repo))
    .map(project => projectCard(project, playable.get(project.repo)));

  for (const [name, cover] of covers) {
    if (!playable.has(name)) cover.remove();
  }
  games.prepend(...additions);
  games.setAttribute('aria-label', data.games.length + ' 款网页游戏，左右滑动浏览');
  controls.hidden = data.games.length < 2;
  updateControls();

  for (const card of projects) {
    const repo = card.dataset.repo;
    if (!listed.has(repo)) {
      card.remove();
    } else if (covers.has(repo) && !playable.has(repo)) {
      card.querySelector('h3 a').href = 'https://github.com/remixjc/' + repo;
      card.querySelector('.source')?.remove();
    } else if (!covers.has(repo) && playable.has(repo)) {
      card.replaceWith(projectCard(data.projects.find(p => p.repo === repo), playable.get(repo)));
    }
  }
  document.querySelector('#list').prepend(...newProjects);
  projects = [...document.querySelectorAll('#list article')];
  showProjects();
}

import('/games-nav/sync.js')
  .then(module => module.loadCatalog())
  .then(applyCatalog)
  .catch(error => console.warn('目录暂时不可用，保留内置项目', error));
