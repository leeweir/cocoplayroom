export const allGamesLabel = '全部';

// 分类顺序只决定导航顺序；空分类不会显示。
// 每个分类在 index.html 有剪纸图标 #icon-<id>，在 style.css 有同名配色，新增分类时两处都要补。
export const categories = [
  { id: 'life', title: '经营生活', description: '做爆米花、调奶茶，再去小镇逛一逛。' },
  { id: 'care', title: '装扮养成', description: '搭配喜欢的裙装，照顾软乎乎的小猫。' },
  { id: 'puzzle', title: '益智解谜', description: '找线索、想办法，解开一个个小谜题。' },
  { id: 'explore', title: '探索漫游', description: '去旅行、逛宫殿，发现小世界里的新风景。' },
  { id: 'garage', title: '汽车改装', description: '挑车漆、换轮毂，把跑车变成喜欢的样子。' },
];

// 按游戏上线时间从新到旧维护；新上线的游戏添加到数组最前面。
// 全部游戏和分类筛选共用此顺序，并把新封面放进 assets/。
// id 保持不变，方便识别上次打开的游戏。
export const games = [
  {
    id: 'dragon-popcorn-shop',
    title: '小火龙的爆米花店',
    description: '和噗噗摘果子，做一桶爆米花。',
    category: 'life',
    image: 'assets/dragon-popcorn-shop.jpg',
    url: 'https://leeweir.github.io/dragon-popcorn-shop/',
  },
  {
    id: 'emotion-game',
    title: '呼呼的森林气象屋',
    description: '和软萌的呼呼一起练习深呼吸，学会照顾自己的小情绪。',
    category: 'puzzle',
    image: 'assets/emotion-game.jpg',
    url: 'https://leeweir.github.io/emotion-game/',
  },
  {
    id: 'southline-sunset-run',
    title: '南湾夜行',
    description: '沿着海岸开车兜风，驾驶直升机探索城市。',
    category: 'explore',
    image: 'assets/southline-sunset-run.jpg',
    url: 'https://leeweir.github.io/southline-sunset-run/',
  },
  {
    id: 'zoocity',
    title: '疯狂动物城·侦探档案',
    description: '和朱迪、尼克一起找线索，解开动物城的谜题。',
    category: 'puzzle',
    image: 'assets/zoocity.jpg',
    url: 'https://leeweir.github.io/zoocity/',
  },
  {
    id: 'cocotravel',
    title: '小小旅行家 Coco',
    description: '和 Coco 一起去纽约、巴黎和东京冒险。',
    category: 'explore',
    image: 'assets/cocotravel.jpg',
    url: 'https://leeweir.github.io/cocotravel/',
  },
  {
    id: 'cocoshop',
    title: '桃桃茶屋',
    description: '调一杯喜欢的奶茶，经营自己的小店。',
    category: 'life',
    image: 'assets/cocoshop.jpg',
    url: 'https://leeweir.github.io/cocoshop/',
  },
  {
    id: 'forbidden-city-axis',
    title: '紫禁城·中轴九阙',
    description: '沿着中轴逛宫殿，看看故宫的日与夜。',
    category: 'explore',
    image: 'assets/forbidden-city-axis.jpg',
    url: 'https://leeweir.github.io/forbidden-city-axis/',
  },
  {
    id: 'supercar',
    title: '流光跑车工作室',
    description: '挑一辆喜欢的跑车，换颜色、开车灯。',
    category: 'garage',
    image: 'assets/supercar.jpg',
    url: 'https://leeweir.github.io/supercar/',
  },
  {
    id: 'royal-closet',
    title: '星愿衣橱',
    description: '换上心爱的裙装，去童话世界冒险。',
    category: 'care',
    image: 'assets/royal-closet.jpg',
    url: 'https://leeweir.github.io/royal-closet/',
  },
  {
    id: 'cococat',
    title: '喵呜小屋',
    description: '领养一只小猫，布置你们温暖的家。',
    category: 'care',
    image: 'assets/cococat.jpg',
    url: 'https://leeweir.github.io/cococat/',
  },
  {
    id: 'perlica-rail',
    title: '小火车接轨',
    description: '转一转铁轨，送小火车平安到站。',
    category: 'puzzle',
    image: 'assets/perlica-rail.jpg',
    url: 'https://leeweir.github.io/perlica-rail/',
  },
  {
    id: 'bunny-carrot-adventure',
    title: '小兔的胡萝卜探险',
    description: '帮小兔找到路线，把胡萝卜带回家。',
    category: 'puzzle',
    image: 'assets/bunny-carrot-adventure.jpg',
    url: 'https://leeweir.github.io/bunny-carrot-adventure/',
  },
  {
    id: 'peppapig',
    title: '佩奇的完美假期',
    description: '和佩奇一起出发，发现假日里的小惊喜。',
    category: 'explore',
    image: 'assets/peppapig.jpg',
    url: 'https://leeweir.github.io/peppapig/',
  },
  {
    id: 'cocoworld',
    title: '可可的小世界',
    description: '走进方块村落，探索自己的小世界。',
    category: 'explore',
    image: 'assets/cocoworld.jpg',
    url: 'https://leeweir.github.io/cocoworld/',
  },
  {
    id: 'cocogame',
    title: '巧克力的蛋仔城',
    description: '逛小镇、种草莓，和新朋友一起玩。',
    category: 'life',
    image: 'assets/cocogame.jpg',
    url: 'https://leeweir.github.io/cocogame/',
  },
];
