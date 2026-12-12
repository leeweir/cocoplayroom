export const favoritesKey = 'coco-game-index:favorites:v1';

// 只保存目录中的编号。存储被禁用时，保留本页内的选择。
export function createFavorites(items, getStorage = () => localStorage) {
  const allowed = new Set(items.map((item) => item.id));
  let chosen = new Set();
  let temporary = false;

  function refresh() {
    if (temporary) return;
    let raw;
    try { raw = getStorage().getItem(favoritesKey); }
    catch { temporary = true; return; }
    let saved;
    try { saved = JSON.parse(raw); }
    catch { saved = []; }
    chosen = new Set(Array.isArray(saved) ? saved.filter((id) => allowed.has(id)) : []);
  }

  refresh();
  return {
    refresh,
    get size() { return chosen.size; },
    get temporary() { return temporary; },
    has(id) { return chosen.has(id); },
    toggle(id) {
      if (!allowed.has(id)) return;
      refresh();
      if (!chosen.delete(id)) chosen.add(id);
      if (temporary) return;
      try { getStorage().setItem(favoritesKey, JSON.stringify([...chosen])); }
      catch { temporary = true; }
    },
  };
}

export function filterItems(items, category, favorites) {
  if (category === 'favorites') return items.filter((item) => favorites.has(item.id));
  return category === 'all' ? items : items.filter((item) => item.category === category);
}

// 只在当前列表内洗牌，同一轮不重复，跨轮尽量避开刚选过的一项。
export function createPicker() {
  let bag = [];
  let pool = [];
  let previous;
  return (items) => {
    if (!items.length) return null;
    if (!bag.length || pool.length !== items.length || items.some((item, i) => item !== pool[i])) {
      pool = items;
      bag = [...items];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length > 1 && bag.at(-1) === previous) {
        [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
      }
    }
    previous = bag.pop();
    return previous;
  };
}
