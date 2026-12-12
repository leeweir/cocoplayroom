import { allGamesLabel, categories, games } from './games.js';
import { createFavorites, createPicker, favoritesKey, filterItems, gardenTheme, isNewRelease, untilMidnight } from './library.js';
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
const favorites = createFavorites(games);
const favoritesLink = document.querySelector('#favorites-link');
const surprise = document.querySelector('#surprise');
const browseAll = document.querySelector('#browse-all');
const nextRandomGame = createPicker();
let visibleGames = [];
let selectedGame;
let pickToken = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let roll = null;
let calendarTimer;
const releaseBadges = [];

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

// 浏览器的原生懒加载在短列表上会提前取完所有图片。只让接近视口的封面发起请求。
const coverObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.src = target.dataset.src;
    observer.unobserve(target);
  }
}, { rootMargin: '96px 0px' }) : null;

function gameCard(game) {
  const card = document.createElement('article');
  card.className = 'game-card';
  card.dataset.category = game.category;
  card.classList.toggle('long-title', [...game.title].length >= 8);
  const link = document.createElement('a');
  link.setAttribute('aria-label', `打开：${game.title}`);
  bindGameLink(link, game);

  const cover = document.createElement('div');
  cover.className = 'cover';
  const image = new Image();
  image.alt = '';
  image.width = 800;
  image.height = 600;
  image.decoding = 'async';
  image.addEventListener('error', () => {
    cover.classList.add('image-missing');
    cover.textContent = game.title;
  }, { once: true });
  if (coverObserver) {
    image.dataset.src = game.image;
    coverObserver.observe(image);
  } else {
    image.loading = 'lazy';
    image.src = game.image;
  }
  cover.append(image);

  const category = document.createElement('p');
  category.className = 'card-category';
  category.append(icon(game.category), categoryById.get(game.category).title);
  if (game.released) {
    const badge = document.querySelector('#new-label').content.firstElementChild.cloneNode(true);
    releaseBadges.push({ game, link, badge });
    category.append(badge);
  }
  const title = document.createElement('h3');
  title.textContent = game.title;
  const description = document.createElement('p');
  description.className = 'card-description';
  description.textContent = game.description;
  link.append(cover, category, title, description);
  const favorite = document.createElement('button');
  favorite.type = 'button';
  favorite.className = 'favorite-button';
  favorite.setAttribute('aria-label', '收藏' + game.title);
  favorite.append(icon('heart'));
  favorite.addEventListener('click', () => toggleFavorite(game, favorite));
  card.append(link, favorite);
  return card;
}

function followFilter(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  const link = event.currentTarget;
  if (location.hash !== link.hash) history.pushState(null, '', link.href);
  refreshCategoryLocation();
  if (link === browseAll) categoryNav.querySelector('a').focus({ preventScroll: true });
  if (gamesSection.getBoundingClientRect().top < 0) gamesSection.scrollIntoView({ block: 'start' });
}

function celebrate(button) {
  if (reducedMotion.matches || !button.animate) return;
  const heart = button.querySelector('.icon');
  heart.animate([
    { transform: 'scale(.8)' }, { transform: 'scale(1.35) rotate(-8deg)', offset: .34 },
    { transform: 'scale(.94)', offset: .68 }, { transform: 'scale(1)' },
  ], { duration: 360, easing: 'ease-out' });
  const stars = icon('sparkles');
  stars.classList.add('sparkles');
  button.append(stars);
  const burst = stars.animate([
    { transform: 'scale(.36) rotate(-12deg)', opacity: 0 },
    { transform: 'scale(.92)', opacity: 1, offset: .36 },
    { transform: 'scale(1.16) translateY(-3px)', opacity: 0 },
  ], { duration: 490, easing: 'ease-out' });
  burst.onfinish = burst.oncancel = () => stars.remove();
}

function toggleFavorite(game, button) {
  const index = visibleGames.indexOf(game);
  favorites.toggle(game.id);
  refreshCategoryLocation();
  const saved = favorites.has(game.id);
  if (saved) celebrate(button);
  status.textContent = (saved ? '已收藏' : '已取消收藏') + game.title;
  document.querySelector('#storage-note').hidden = !favorites.temporary;
  if (button.closest('article').hidden) {
    const remaining = groupsContainer.querySelectorAll('article:not([hidden]) .favorite-button');
    (remaining[index] ?? remaining[index - 1] ?? browseAll).focus();
  }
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
    unit.textContent = '项内容';
    total.append(String(category.count), unit);
    link.append(icon(link.dataset.category), label, total);
    link.addEventListener('click', followFilter);
    item.append(link);
    return item;
  });
  groupsContainer.replaceChildren(...cards);
  document.querySelector('#category-links').replaceChildren(...links);
  categoryNav.hidden = !cards.length;
  favoritesLink.hidden = !cards.length;
  favoritesLink.addEventListener('click', followFilter);
  browseAll.addEventListener('click', followFilter);
  refreshCategoryLocation();
}

function refreshCategoryLocation() {
  cancelRoll();
  // 兼容以前分享的「汽车改装」链接。
  const hash = location.hash === '#category-garage' ? '#category-experience' : location.hash;
  const selected = activeCategories.find((category) => hash === '#category-' + category.id);
  const savedOnly = hash === '#favorites';
  const filter = savedOnly ? 'favorites' : selected?.id ?? 'all';
  visibleGames = filterItems(games, filter, favorites);
  const visible = new Set(visibleGames.map((game) => game.id));
  for (const card of groupsContainer.children) {
    const id = card.querySelector('a').dataset.gameId;
    card.hidden = !visible.has(id);
    const button = card.querySelector('.favorite-button');
    button.setAttribute('aria-pressed', String(favorites.has(id)));
    button.title = favorites.has(id) ? '取消收藏' : '加入收藏';
  }
  for (const link of [favoritesLink, ...categoryNav.querySelectorAll('a')]) {
    const current = link === favoritesLink ? savedOnly : link.dataset.category === filter;
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('#favorites-count').textContent = favorites.size;
  document.querySelector('#empty-favorites').hidden = !savedOnly || visibleGames.length > 0;
  surprise.disabled = visibleGames.length === 0;
  if (dialog.open) {
    if (!visibleGames.includes(selectedGame)) dialog.close();
    else document.querySelector('#pick-again').disabled = visibleGames.length < 2;
  }
  gamesHeading.textContent = savedOnly ? '我的收藏' : selected?.title ?? allGamesHeading;
  categoryDescription.hidden = !selected;
  categoryDescription.textContent = selected?.description ?? '';
  status.textContent = gamesHeading.textContent + '，共 ' + visibleGames.length + ' 项。';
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
  link.setAttribute('aria-label', `再次打开：${game.title}`);
}

// 转动期间不提前抽取。当用户切换分类、离开或关闭弹窗时，取消这次推荐。
function cancelRoll() {
  if (!roll) return;
  roll.cancel();
  roll = null;
}

function rollAndPick(event) {
  if (roll || !visibleGames.length) return;
  const dice = event.currentTarget.querySelector('.icon');
  if (reducedMotion.matches || !dice.animate) return pickGame();
  const animation = dice.animate([
    { transform: 'translateY(0) rotate(0)' },
    { transform: 'translateY(-7px) rotate(155deg)', offset: .38 },
    { transform: 'translateY(1px) rotate(325deg)', offset: .8 },
    { transform: 'translateY(0) rotate(360deg)' },
  ], { duration: 380, easing: 'ease-in-out' });
  roll = animation;
  animation.onfinish = () => {
    if (roll !== animation) return;
    roll = null;
    pickGame();
  };
}

function pickGame() {
  const next = nextRandomGame(visibleGames);
  if (!next) return;
  selectedGame = next;
  const token = ++pickToken;
  dialog.dataset.category = selectedGame.category;
  document.querySelector('#pick-title').textContent = selectedGame.title;
  document.querySelector('#pick-description').textContent = selectedGame.description;
  const image = document.querySelector('#pick-image');
  const cover = image.parentElement;
  cover.hidden = false;
  image.alt = '';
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
  link.setAttribute('aria-label', `就选这个：${selectedGame.title}`);
  document.querySelector('#pick-again').disabled = visibleGames.length < 2;
  if (!dialog.open) dialog.showModal();
}

window.addEventListener('hashchange', refreshCategoryLocation);
window.addEventListener('popstate', refreshCategoryLocation);
surprise.addEventListener('click', rollAndPick);
document.querySelector('#pick-again').addEventListener('click', rollAndPick);
dialog.addEventListener('close', cancelRoll);
window.addEventListener('pagehide', cancelRoll);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') cancelRoll();
});
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const box = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
});
document.addEventListener('DOMContentLoaded', () => flushGameClicks(), { once: true });

function refreshCalendar() {
  const now = Date.now();
  document.querySelector('#season-art').setAttribute('href', '#' + gardenTheme(now));
  for (const { game, link, badge } of releaseBadges) {
    badge.hidden = !isNewRelease(game.released, now);
    link.setAttribute('aria-label', (badge.hidden ? '打开：' : '新上线，打开：') + game.title);
  }
  // 页面跨天一直开着时，也能按时更换季节装饰、取下过期贴纸。
  clearTimeout(calendarTimer);
  calendarTimer = setTimeout(refreshCalendar, untilMidnight(now));
}

function refreshLibrary() {
  favorites.refresh();
  refreshCategoryLocation();
  refreshRecent();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshCalendar();
});
window.addEventListener('pageshow', () => {
  refreshCalendar();
  refreshLibrary();
  flushGameClicks();
});
window.addEventListener('storage', (event) => {
  if (event.key === lastGameKey || event.key === favoritesKey || event.key === null) refreshLibrary();
});

renderGames();
refreshCalendar();
refreshRecent();
surprise.hidden = !games.length;
