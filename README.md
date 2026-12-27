# 可可的游戏小屋

给可可的小游戏和互动体验入口。封面来自实际画面，点击卡片进入对应的独立页面。

纯 HTML、CSS 和 JavaScript，不需要框架、账号、后端或安装依赖。

## 本地预览

需要 Node.js 22 或更新版本：

```sh
npm run dev      # 预览源码
npm run preview  # 构建后预览 dist/，与线上发布内容一致
```

打开 <http://127.0.0.1:4177>。在同一局域网的手机或平板上查看：`HOST=0.0.0.0 npm run dev`，再打开这台电脑的局域网 IP。不建议双击 HTML，因为浏览器会限制本地文件的 JavaScript 模块。

```sh
npm run check        # 本地目录、图片和单元测试
npm run check:live   # 检查线上链接和 Umami 标记
npm run build
```

`check` 校验游戏数据、封面文件、图片体积（`assets/` 每个文件不超过 150KB 且无闲置文件）、浅色与深色分类配色和图标、`manifest.webmanifest`，以及圆体字体是否缺字。`build` 把发布文件复制到 `dist/`，根据 `games.js` 生成可直接使用的分类链接，脚本就绪后才替换为交互卡片，并给样式、脚本、字体、清单和图片地址加上内容哈希版本号：文件内容变了，浏览器就会取新版本，源码里不写版本号。

## 添加游戏或互动体验

1. 截取游戏的角色或玩法画面，裁成 4:3，先缩到约 160px 宽确认能辨认主角或动作，再导出 800×600 JPG 到 `assets/`。文件名使用小写字母、数字和连字符，例如：

```sh
sips --cropToHeightWidth 900 1200 截图.png --out /tmp/cover.png   # 先裁成 4:3
sips -z 600 800 -s format jpeg -s formatOptions 78 /tmp/cover.png --out assets/new-game.jpg
```

2. 按上线时间从新到旧把新内容插入 `games.js` 的 `games` 数组，例如：

```js
{
  id: 'new-game',
  released: '2026-12-12', // 换成实际的上线日期（北京时间）
  title: '新游戏的名字',
  description: '一句小朋友看得懂的介绍。',
  category: 'puzzle',
  image: 'assets/new-game.jpg',
  url: 'https://leeweir.github.io/new-game/',
},
```

3. 在 `ANALYTICS.md` 中补上名称、标签和路径，再运行 `npm run check`。如果提示圆体字体缺字（新游戏名里有新字），按下方「圆体字体」重新生成子集。
4. 确认独立页面已上线，运行 `npm run check:live`，通过后提交并推送到 `main`。

分类在 `games.js` 的 `categories` 中维护，当前为 `life` 经营生活、`care` 装扮养成、`puzzle` 益智解谜、`explore` 探索漫游、`experience` 互动体验。旧的 `#category-garage` 链接也会进入互动体验。卡片的分类标签、分类按钮和推荐弹窗都使用对应的分类配色。新增分类时，在 `index.html` 加一个剪纸图标 `<symbol id="icon-<id>">`，在 `style.css` 加一组 `[data-category="<id>"]` 浅色与深色配色，`check` 会检查这两处。

### 圆体字体

标题、分类和按钮使用资源圆体 Resource Han Rounded Bold（SIL OFL 1.1，许可证见 `assets/resource-han-rounded-OFL.txt`）。当前字体文件约 32 KB。字符来自 HTML 的一至三级标题、带 `data-rounded` 的静态文案、分类与游戏名称，以及可打印的非空白 ASCII 字符。新增静态圆体按钮时为其添加 `data-rounded`。重新生成子集：

```sh
# 源字体：https://github.com/CyanoHao/Resource-Han-Rounded/releases/tag/v0.990 的 RHR-CN-0.990.7z 中的 ResourceHanRoundedCN-Bold.ttf
node scripts/font.mjs > /tmp/rounded.txt
uvx --from 'fonttools[woff]' pyftsubset ResourceHanRoundedCN-Bold.ttf --text-file=/tmp/rounded.txt --flavor=woff2 --output-file=assets/resource-han-rounded-bold.woff2
```

内容按上线时间倒序排列，分类和收藏沿用此顺序。`released` 是可选的上线日期（`YYYY-MM-DD`），从北京时间上线当天起显示七天「新」贴纸，未填写就不显示。「帮我选一个」只在当前列表里抽取，一轮内不重复。URL 锚点记录所选分类，支持前进和返回。空分类不会显示。内容编号保持稳定，以便识别收藏和最近打开的内容。

## 发布

GitHub Pages 仓库为 `leeweir/cocoplayroom`，发布地址为 <https://leeweir.github.io/cocoplayroom/>。

仓库的 Settings → Pages → Source 设为 GitHub Actions。推送到 `main` 后，`.github/workflows/pages.yml` 自动校验、构建并发布 `dist/`，也可以从 Actions 手动运行。

当 `games.js` 发生改动或手动发布时，工作流还会读取各站的公开 HTML，核对访问状态、Umami 站点 ID 和标签。此检查不执行脚本，也不发送统计事件。验证实际请求仍需在浏览器中拦截采集请求并检查内容。

## 数据与跳转

- 游戏直接在当前标签页打开，用浏览器返回即可回到入口。
- “上次打开”只保存最后点击的内容编号，使用独立键 `coco-game-index:last-game:v1`。
- “我的收藏”只在当前浏览器的 `coco-game-index:favorites:v1` 保存编号，支持同浏览器标签页同步。禁用存储时只保留本页选择。切换收藏不会跳转，也不发送统计事件。
- 不读取、修改或迁移游戏进度，不提供跨设备存档同步。
- 浏览器禁止本地存储时仍可正常打开游戏，只是不记住上次点击。
- 正文使用系统字体，标题使用随网站发布的圆体子集；所有字体、封面和首页插画都随网站发布。
- Umami 汇总入口访问量与各游戏点击量，详见 [入口统计说明](ANALYTICS.md)。
- 页面没有广告、自动播放声音或第三方字体请求。

## 图片与设计

2026-12-28 新增《橘子快送 · 海风市骑手日记》，归入「经营生活」。封面取自海边骑行场景，隐藏操作界面后按 800×600 截取骑手、摩天轮和灯塔同框的画面。

2026-12-22 新增《圣诞雪球夜》，归入「益智解谜」。游戏内可选八关「弹射闯关」或「经典模式」。封面取自经典模式第一关扔雪球点亮彩灯的实景，隐藏操作按钮后按 800×600 截取。

2026-12-13 新增《雪王大冒险：飞跃上海》，归入「探索漫游」。封面取自游戏的标题画面，隐藏菜单按钮后按 800×600 截取雪王和东方明珠同框的场景。

2026-12-13 新增「我的老师日记」，放在「经营生活」首位。封面取自游戏内李老师站在黑板前的镜头，隐藏操作按钮后按 800×600 原比例截图。

2026-12-12 新增「上海陆家嘴」和「圆明园·上下天光」，分别选用外滩和临湖亭的实景画面。它们与紫禁城、流光跑车工作室归入互动体验。首页仅在封面接近可视区域时请求图片。

游戏封面截取自对应的已发布游戏。2026-10-25 新增「疯狂动物城·侦探档案」和「小小旅行家 Coco」，入口共十二个游戏；新游戏地址与封面已在浏览器核对。
2026-11-19 更新「疯狂动物城·侦探档案」封面，截取已发布版本 `88a4ccc` 的新版选角画面；图片与模块地址加入版本号以刷新缓存。
2026-11-22 新增「南湾夜行」，归入探索漫游，并按上线时间排在入口及分类的最前面；封面截取自已发布游戏的实际驾驶画面，入口现有十三个游戏。
2026-11-22 封面统一缩到 800px 宽，首页插画改用 420px 宽的 JPG（原始 PNG 移到 `design/`），首次访问从约 3.6MB 降到约 1.1MB；预加载游戏数据模块，统计脚本排在入口脚本之后执行，封面不再等待外部统计脚本。
2026-11-22 剪纸书架改版：封面统一重新截取为 4:3 的标题或角色画面；卡片以封面为主，去掉「开始玩」行；每个分类有剪纸图标和取自首页插画的配色；首页插画抠成透明底放大展示，深色模式下不再出现奶油色方块；标题改用资源圆体。
2026-11-22 更新「南湾夜行」和「桃桃茶屋」封面：分别截取已发布版本 `9d8ec48` 的日落跑车标题画面与 `10aba75` 的绘本店面、人物画面；保持 800×600，沿用构建时的内容哈希刷新图片缓存。
首页插画使用内置 ImageGen 生成，详见 `DESIGN.md` 的完整提示词。

视觉方向：剪纸绘本风的儿童游戏书架，以图找游戏。分类用图标和颜色区分，桌面四列、平板三列、手机双列，手机隐藏游戏介绍。配色跟随系统的明暗偏好，减少动态效果的系统设置也会生效。详见 `DESIGN.md`。
