import { allGamesLabel, categories, games } from './games.js';
import { flushGameClicks, trackGameClick } from './analytics.js';

const gamesSection = document.querySelector('#games');
const groupsContainer = document.querySelector('#game-groups');
const status = document.querySelector('#status');
const categoryNav = document.querySelector('#category-nav');
const gamesHeading = document.querySelector('#games-title');
const categoryDescription = document.querySelector('#category-description');
const allGamesHeading = gamesHeading.textContent;
const dialog = document.querySelector('#pick-dialog');
const lastGameKey = 'coco-game-index:last-game:v1';
const categoryById = new Map(categories.map((category) => [category.id, category]));
const activeCategories = categories.filter((category) => games.some((game) => game.category === category.id));
let selectedGame;
let pickBag = [];
let pickToken = 0;

function rememberGame(id) {
  // 只记录入口使用情况，绝不读写各个游戏的存档。
  try { localStorage.setItem(lastGameKey, id); } catch { /* 禁止存储时仍然能打开游戏。 */ }
}

function openGame(game, source) {
  rememberGame(game.id);
  trackGameClick(game, source);
}

function bindGameLink(link, game, source = 'card') {
  link.href = game.url;
  link.rel = 'noopener';
  link.dataset.gameId = game.id;
  link.dataset.entrySource = source;
  // 使用可替换的处理函数，避免刷新「上次玩了」或随机推荐时重复埋点。
  link.onclick = () => openGame(game, source);
  link.onauxclick = (event) => {
    if (event.button === 1) openGame(game, source);
  };
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#icon-${name}`);
  svg.append(use);
  return svg;
}

function gameCard(game, index) {
  const card = document.createElement('article');
  card.className = 'game-card';
  card.dataset.category = game.category;
  const link = document.createElement('a');
  link.setAttribute('aria-label', `开始玩：${game.title}`);
  bindGameLink(link, game);

  const cover = document.createElement('div');
  cover.className = 'cover';
  const image = new Image();
  image.src = game.image;
  image.alt = `${game.title}的游戏画面`;
  image.width = 800;
  image.height = 600;
  image.loading = index < 4 ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    cover.classList.add('image-missing');
    cover.textContent = game.title;
  }, { once: true });
  cover.append(image);

  const category = document.createElement('p');
  category.className = 'card-category';
  category.append(icon(game.category), categoryById.get(game.category).title);
  const title = document.createElement('h3');
  title.textContent = game.title;
  const description = document.createElement('p');
  description.className = 'card-description';
  description.textContent = game.description;
  link.append(cover, category, title, description);
  card.append(link);
  return card;
}

function renderGames() {
  const cards = games.map(gameCard);
  const links = [{ id: '', title: allGamesLabel, count: games.length }, ...activeCategories.map((category) => ({
    ...category, count: games.filter((game) => game.category === category.id).length,
  }))].map((category) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const hash = category.id ? `category-${category.id}` : 'games';
    link.href = `${location.pathname}${location.search}#${hash}`;
    link.dataset.category = category.id || 'all';
    if (category.id) link.id = hash;
    const label = document.createElement('span');
    label.textContent = category.title;
    const total = document.createElement('span');
    total.className = 'nav-count';
    const unit = document.createElement('span');
    unit.className = 'sr-only';
    unit.textContent = '个游戏';
    total.append(String(category.count), unit);
    link.append(icon(link.dataset.category), label, total);
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const targetHash = `#${hash}`;
      if (location.hash !== targetHash) history.pushState(null, '', link.href);
      refreshCategoryLocation();
      if (gamesSection.getBoundingClientRect().top < 0) gamesSection.scrollIntoView({ block: 'start' });
    });
    item.append(link);
    return item;
  });
  groupsContainer.replaceChildren(...cards);
  document.querySelector('#category-links').replaceChildren(...links);
  categoryNav.hidden = !cards.length;
  if (!cards.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-message';
    empty.textContent = '新的小游戏正在准备，过一会儿再来看看吧。';
    groupsContainer.append(empty);
  }
  refreshCategoryLocation();
}

function refreshCategoryLocation() {
  const selected = activeCategories.find((category) => location.hash === `#category-${category.id}`);
  let visible = 0;
  for (const card of groupsContainer.querySelectorAll('.game-card')) {
    card.hidden = !!selected && card.dataset.category !== selected.id;
    if (!card.hidden) visible++;
  }
  const categoryList = categoryNav.querySelector('ul');
  for (const link of categoryNav.querySelectorAll('a')) {
    if (link.hash === (selected ? location.hash : '#games')) {
      link.setAttribute('aria-current', 'location');
      if (selected && categoryList.scrollWidth > categoryList.clientWidth) {
        const listBox = categoryList.getBoundingClientRect();
        const linkBox = link.getBoundingClientRect();
        if (linkBox.left < listBox.left || linkBox.right > listBox.right) {
          categoryList.scrollBy({ left: linkBox.left - listBox.left - 12 });
        }
      }
    } else link.removeAttribute('aria-current');
  }
  // 筛选后卡片上的分类标签与标题重复，只在「全部」中显示。
  groupsContainer.classList.toggle('is-filtered', !!selected);
  gamesHeading.textContent = selected?.title ?? allGamesHeading;
  categoryDescription.hidden = !selected;
  categoryDescription.textContent = selected?.description ?? '';
  status.textContent = `正在显示${selected?.title ?? allGamesLabel}，共 ${visible} 个游戏。`;
}

function refreshRecent() {
  let id;
  try { id = localStorage.getItem(lastGameKey); } catch { return; }
  const game = games.find((item) => item.id === id);
  document.querySelector('#recent').hidden = !game;
  if (!game) return;
  document.querySelector('#recent-title').textContent = game.title;
  const image = document.querySelector('#recent-image');
  image.hidden = false;
  image.onerror = () => { image.hidden = true; };
  image.src = game.image;
  const link = document.querySelector('#recent-link');
  bindGameLink(link, game, 'recent');
  link.setAttribute('aria-label', `再去玩：${game.title}`);
}

function nextRandomGame() {
  if (!games.length) return null;
  if (!pickBag.length) {
    pickBag = [...games];
    for (let i = pickBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pickBag[i], pickBag[j]] = [pickBag[j], pickBag[i]];
    }
    if (pickBag.length > 1 && pickBag[pickBag.length - 1].id === selectedGame?.id) {
      [pickBag[0], pickBag[pickBag.length - 1]] = [pickBag[pickBag.length - 1], pickBag[0]];
    }
  }
  return pickBag.pop();
}

function pickGame() {
  const next = nextRandomGame();
  if (!next) return;
  selectedGame = next;
  const token = ++pickToken;
  dialog.dataset.category = selectedGame.category;
  document.querySelector('#pick-title').textContent = selectedGame.title;
  document.querySelector('#pick-description').textContent = selectedGame.description;
  const image = document.querySelector('#pick-image');
  const cover = image.parentElement;
  cover.hidden = false;
  image.alt = `${selectedGame.title}的游戏画面`;
  image.onload = () => {
    if (token === pickToken) image.classList.remove('is-loading');
  };
  image.onerror = () => {
    if (token === pickToken) cover.hidden = true;
  };
  image.classList.add('is-loading');
  image.src = selectedGame.image;
  if (image.complete && image.naturalWidth > 0) image.classList.remove('is-loading');
  const link = document.querySelector('#pick-link');
  bindGameLink(link, selectedGame, 'random');
  link.setAttribute('aria-label', `就玩这个：${selectedGame.title}`);
  document.querySelector('#pick-again').disabled = games.length < 2;
  if (!dialog.open) dialog.showModal();
}

window.addEventListener('hashchange', refreshCategoryLocation);
window.addEventListener('popstate', refreshCategoryLocation);
document.querySelector('#surprise').addEventListener('click', pickGame);
document.querySelector('#pick-again').addEventListener('click', pickGame);
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const box = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
});
document.addEventListener('DOMContentLoaded', () => flushGameClicks(), { once: true });
window.addEventListener('pageshow', () => {
  refreshRecent();
  flushGameClicks();
});
window.addEventListener('storage', (event) => {
  if (event.key === lastGameKey || event.key === null) refreshRecent();
});

renderGames();
refreshRecent();
document.querySelector('#surprise').hidden = !games.length;
